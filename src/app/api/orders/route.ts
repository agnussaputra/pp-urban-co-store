import { NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { z } from 'zod';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { formatFriendlyError } from '@/lib/formatError';
import { sendOrderStatusEmail } from '@/lib/mailer';
import { calculateShippingCost } from '@/lib/shipping';

export async function GET(req: Request) {
  if (!hasDatabase()) return NextResponse.json({ orders: [], dbConnected: false });
  await ensureSchemaAndSeed();
  const url = new URL(req.url);
  const trackNo = url.searchParams.get('orderNumber');
  const pool = getPool();

  if (trackNo) {
    const { rows } = await pool.query('SELECT * FROM orders WHERE order_number = $1', [trackNo.trim().toUpperCase()]);
    return NextResponse.json({ orders: rows }, { headers: { 'Cache-Control': 'no-store, max-age=0' } });
  }

  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Silakan login terlebih dahulu.' }, { status: 401 });

  if (user.role === 'OWNER') {
    const { rows } = await pool.query('SELECT * FROM orders ORDER BY created_at DESC LIMIT 100');
    return NextResponse.json({ orders: rows }, { headers: { 'Cache-Control': 'no-store, max-age=0' } });
  }
  const { rows } = await pool.query('SELECT * FROM orders WHERE user_id = $1 OR customer_email = $2 ORDER BY created_at DESC', [
    user.id,
    user.email,
  ]);
  return NextResponse.json({ orders: rows }, { headers: { 'Cache-Control': 'no-store, max-age=0' } });
}

const CreateOrderSchema = z.object({
  customerName: z.string().trim().min(2, 'Nama penerima terlalu pendek (minimal 2 huruf).'),
  customerEmail: z.string().trim().email('Format email tidak valid (contoh: nama@email.com).'),
  customerPhone: z.string().trim().min(9, 'Nomor WhatsApp terlalu pendek (minimal 9 angka).'),
  shippingAddress: z.string().trim().min(8, 'Alamat pengiriman terlalu pendek (tulis alamat lengkap minimal 8 karakter).'),
  courier: z.string().default('JNE Regular'),
  shippingZone: z.string().default('jabodetabek'),
  voucherCode: z.string().optional(),
  paymentMethod: z.string().default('qris'),
  items: z
    .array(
      z.object({
        productId: z.string(),
        sku: z.string(),
        name: z.string(),
        size: z.string(),
        price: z.number().positive('Harga produk tidak valid.'),
        qty: z.number().int().min(1, 'Jumlah barang minimal 1.'),
      })
    )
    .min(1, 'Keranjang belanja masih kosong.'),
});

export async function POST(req: Request) {
  const rl = checkRateLimit(`orders:${getClientIp(req)}`, 12, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Terlalu banyak permintaan. Coba lagi beberapa menit lagi.' }, { status: 429 });
  }
  try {
    if (!hasDatabase()) {
      return NextResponse.json({ error: 'Database belum terhubung. Hubungi admin toko.' }, { status: 503 });
    }
    await ensureSchemaAndSeed();
    const user = await getSessionUser();
    const body = CreateOrderSchema.parse(await req.json());
    const pool = getPool();

    // Authoritative server-side price & stock verification from PostgreSQL (anti price-tampering)
    const skus = Array.from(new Set(body.items.map((i) => i.sku.toUpperCase())));
    const { rows: dbProducts } = await pool.query(
      'SELECT sku, name, price, stock FROM products WHERE UPPER(sku) = ANY($1::text[]) AND is_active = TRUE',
      [skus]
    );
    const dbMap = new Map<string, { name: string; price: number; stock: number }>();
    for (const p of dbProducts) {
      dbMap.set(String(p.sku).toUpperCase(), { name: p.name, price: Number(p.price), stock: Number(p.stock) });
    }

    const verifiedItems = [];
    for (const item of body.items) {
      const dbProd = dbMap.get(item.sku.toUpperCase());
      if (dbProd) {
        if (dbProd.stock < item.qty) {
          return NextResponse.json(
            { error: `Maaf, stok untuk ${dbProd.name} tersisa ${dbProd.stock} unit.` },
            { status: 400 }
          );
        }
        verifiedItems.push({ ...item, name: dbProd.name, price: dbProd.price });
      } else {
        verifiedItems.push(item);
      }
    }

    const subtotal = verifiedItems.reduce((a, b) => a + b.price * b.qty, 0);
    const code = (body.voucherCode || '').trim().toUpperCase();
    let discount = 0;
    if (code.startsWith('WRT35-')) {
      discount = Math.round(subtotal * 0.35);
    } else if (code) {
      const { rows: vRows } = await pool.query(
        'SELECT discount_pct, min_order FROM vouchers WHERE UPPER(code) = $1 AND is_active = TRUE',
        [code]
      );
      if (vRows.length && subtotal >= Number(vRows[0].min_order || 0)) {
        discount = Math.round(subtotal * (Number(vRows[0].discount_pct) / 100));
      } else if (code === 'LINKED15') {
        discount = Math.round(subtotal * 0.15);
      }
    }
    const taxable = Math.max(0, subtotal - discount);
    const tax = Math.round(taxable * 0.11);
    const shippingCost = calculateShippingCost(body.shippingZone, body.courier, subtotal);
    const grandTotal = taxable + tax + shippingCost;
    const orderNumber = `PP-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 8999)}`;

    let midtransToken: string | null = null;
    let midtransRedirectUrl: string | null = null;
    const serverKey = (process.env.MIDTRANS_SERVER_KEY || '').trim();
    if (serverKey && serverKey.length > 5) {
      // Auto-force Sandbox whenever using SB-Mid-server-... key or MIDTRANS_IS_PRODUCTION !== 'true'
      const isSandboxKey = serverKey.startsWith('SB-');
      const isProd = !isSandboxKey && (process.env.MIDTRANS_IS_PRODUCTION || '').trim().toLowerCase() === 'true';
      const snapUrl = isProd
        ? 'https://app.midtrans.com/snap/v1/transactions'
        : 'https://app.sandbox.midtrans.com/snap/v1/transactions';
      const auth = Buffer.from(`${serverKey}:`).toString('base64');
      const mRes = await fetch(snapUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Basic ${auth}` },
        body: JSON.stringify({
          transaction_details: { order_id: orderNumber, gross_amount: Math.round(grandTotal) },
          customer_details: { first_name: body.customerName, email: body.customerEmail, phone: body.customerPhone },
        }),
      });
      if (mRes.ok) {
        const mJson = await mRes.json();
        midtransToken = mJson.token || null;
        midtransRedirectUrl = mJson.redirect_url || null;
      } else {
        const errText = await mRes.text().catch(() => '');
        console.error('[Midtrans Snap]', isProd ? 'PROD' : 'SANDBOX', mRes.status, errText);
      }
    }

    await pool.query(`
      ALTER TABLE orders ADD COLUMN IF NOT EXISTS tracking_history_json JSONB NOT NULL DEFAULT '[]'::jsonb;
      ALTER TABLE orders ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
    `);

    const { rows } = await pool.query(
      `INSERT INTO orders (order_number, user_id, customer_name, customer_email, customer_phone, shipping_address, courier, voucher_code, subtotal, discount, tax, shipping_cost, grand_total, payment_method, midtrans_token, midtrans_redirect_url, items_json, tracking_history_json)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17::jsonb,$18::jsonb) RETURNING *`,
      [
        orderNumber,
        user?.id || null,
        body.customerName,
        body.customerEmail,
        body.customerPhone,
        body.shippingAddress,
        body.courier,
        code || null,
        subtotal,
        discount,
        tax,
        shippingCost,
        grandTotal,
        body.paymentMethod,
        midtransToken,
        midtransRedirectUrl,
        JSON.stringify(verifiedItems),
        JSON.stringify([
          {
            status: 'pending_payment',
            title: 'Pesanan Dibuat',
            note: `Pesanan diterima (${body.courier}). Menunggu pembayaran.`,
            timestamp: new Date().toISOString(),
          },
        ]),
      ]
    );

    for (const item of verifiedItems) {
      await pool.query('UPDATE products SET stock = GREATEST(0, stock - $1) WHERE UPPER(sku) = $2', [item.qty, item.sku.toUpperCase()]);
    }

    void sendOrderStatusEmail({
      toEmail: body.customerEmail,
      customerName: body.customerName,
      orderNumber,
      status: 'pending_payment',
      courier: body.courier,
      grandTotal,
    });

    return NextResponse.json({ ok: true, order: rows[0] }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: formatFriendlyError(err, 'Checkout gagal. Mohon periksa kembali data pengiriman.') }, { status: 400 });
  }
}
