import { NextResponse } from 'next/server';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function POST() {
  const user = await getSessionUser();
  if (!user || user.role !== 'OWNER') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  if (!hasDatabase()) {
    return NextResponse.json({ error: 'Database belum terhubung' }, { status: 503 });
  }
  await ensureSchemaAndSeed();
  const pool = getPool();

  const [ordersRes, prodsRes, usersRes] = await Promise.all([
    pool.query('SELECT order_status, payment_status, grand_total, created_at FROM orders'),
    pool.query('SELECT name, category, stock, price FROM products WHERE is_active = TRUE ORDER BY stock ASC'),
    pool.query('SELECT COUNT(*)::int AS total FROM users'),
  ]);

  const orders = ordersRes.rows;
  const products = prodsRes.rows;
  const totalRevenue = orders.reduce((s, o) => s + Number(o.grand_total || 0), 0);
  const paidRevenue = orders
    .filter((o) => o.payment_status === 'paid' || o.order_status === 'delivered' || o.order_status === 'shipped')
    .reduce((s, o) => s + Number(o.grand_total || 0), 0);
  const pendingOrders = orders.filter((o) => o.order_status === 'pending_payment');
  const pendingValue = pendingOrders.reduce((s, o) => s + Number(o.grand_total || 0), 0);
  const lowStock = products.filter((p) => Number(p.stock) <= 10).slice(0, 5);

  const summary = {
    totalOrders: orders.length,
    totalUsers: usersRes.rows[0]?.total || 0,
    totalRevenue,
    paidRevenue,
    pendingCount: pendingOrders.length,
    pendingValue,
    lowStockNames: lowStock.map((p) => `${p.name} (sisa ${p.stock})`),
  };

  const fallbackInsight = [
    `• Omzet Terbayar: Rp ${Math.round(paidRevenue).toLocaleString('id-ID')} dari total Rp ${Math.round(totalRevenue).toLocaleString('id-ID')} (${orders.length} pesanan).`,
    `• Potensi Konversi Pending: Ada ${pendingOrders.length} pesanan menunggu bayar senilai Rp ${Math.round(pendingValue).toLocaleString('id-ID')} — segera follow-up via WhatsApp atau ingatkan pembayaran Midtrans.`,
    lowStock.length
      ? `• Prioritas Restock: ${summary.lowStockNames.join(', ')}.`
      : `• Status Stok Aman: Seluruh ${products.length} SKU aktif masih memiliki stok di atas 10 unit.`,
    `• Rekomendasi Promo: Dorong belanja minimal Rp 400.000 (Gratis Ongkir) + voucher LINKED15 lewat fitur Smart Gear Finder & AI Style Scanner.`,
  ].join('\n');

  const groqKey = (process.env.GROQ_API_KEY || '').trim();
  if (groqKey.length > 10) {
    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model: 'openai/gpt-oss-120b',
          temperature: 0.4,
          max_tokens: 450,
          messages: [
            {
              role: 'system',
              content:
                'Kamu adalah Executive Business Co-Pilot untuk toko urban outdoor PNP Urban Co. Jawab dalam Bahasa Indonesia ringkas (4 poin bullet padat, tanpa basa-basi, pakai angka nyata yang diberikan).',
            },
            {
              role: 'user',
              content: `Analisis data live PostgreSQL berikut dan berikan 4 rekomendasi aksi bisnis konkret: ${JSON.stringify(summary)}`,
            },
          ],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const aiText = data?.choices?.[0]?.message?.content?.trim();
        if (aiText) {
          return NextResponse.json({ ok: true, provider: 'groq', insight: aiText, summary });
        }
      }
    } catch {
      // fall through to deterministic insight
    }
  }

  return NextResponse.json({ ok: true, provider: 'analytics', insight: fallbackInsight, summary });
}
