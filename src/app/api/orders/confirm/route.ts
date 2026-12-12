import { NextResponse } from 'next/server';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { sendOrderStatusEmail } from '@/lib/mailer';

export async function POST(req: Request) {
  try {
    if (!hasDatabase()) return NextResponse.json({ error: 'DB tidak terhubung' }, { status: 503 });
    await ensureSchemaAndSeed();
    const { orderNumber } = await req.json();
    if (!orderNumber || typeof orderNumber !== 'string') {
      return NextResponse.json({ error: 'Nomor pesanan wajib diisi.' }, { status: 400 });
    }
    const pool = getPool();
    await pool.query(`
      ALTER TABLE orders ADD COLUMN IF NOT EXISTS tracking_history_json JSONB NOT NULL DEFAULT '[]'::jsonb;
      ALTER TABLE orders ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
    `);

    const cur = await pool.query('SELECT * FROM orders WHERE UPPER(order_number) = UPPER($1) LIMIT 1', [orderNumber.trim()]);
    if (!cur.rows.length) return NextResponse.json({ error: 'Pesanan tidak ditemukan.' }, { status: 404 });
    const existing = cur.rows[0];

    if (existing.order_status !== 'shipped') {
      return NextResponse.json({ error: 'Konfirmasi penerimaan hanya tersedia saat paket berstatus Dikirim.' }, { status: 400 });
    }

    const history = Array.isArray(existing.tracking_history_json) ? [...existing.tracking_history_json] : [];
    history.push({
      status: 'delivered',
      title: 'Pesanan Diterima Pelanggan',
      note: 'Pelanggan mengonfirmasi paket telah tiba dengan baik.',
      timestamp: new Date().toISOString(),
    });

    const { rows } = await pool.query(
      `UPDATE orders
       SET order_status = 'delivered',
           payment_status = 'paid',
           tracking_history_json = $2::jsonb,
           updated_at = NOW()
       WHERE id = $1 RETURNING *`,
      [existing.id, JSON.stringify(history)]
    );

    const updated = rows[0];
    void sendOrderStatusEmail({
      toEmail: updated.customer_email,
      customerName: updated.customer_name,
      orderNumber: updated.order_number,
      status: 'delivered',
      trackingNumber: updated.tracking_number,
      courier: updated.courier,
      grandTotal: Number(updated.grand_total),
    });

    return NextResponse.json({ ok: true, order: updated });
  } catch {
    return NextResponse.json({ error: 'Gagal mengonfirmasi penerimaan pesanan.' }, { status: 500 });
  }
}
