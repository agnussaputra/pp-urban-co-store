import { NextResponse } from 'next/server';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { sendOrderStatusEmail } from '@/lib/mailer';

const EVENT_LABELS: Record<string, { title: string; note: (courier?: string, resi?: string) => string }> = {
  paid: {
    title: 'Pembayaran Terkonfirmasi (Lunas)',
    note: () => 'Pembayaran telah diverifikasi oleh Owner PNP Urban Co.',
  },
  packing: {
    title: 'Pesanan Sedang Dikemas',
    note: () => 'Tim gudang sedang melakukan QC dan mengemas produkmu dengan aman.',
  },
  shipped: {
    title: 'Paket Diserahkan ke Kurir',
    note: (courier, resi) =>
      `Paket telah dikirim via ${courier || 'Ekspedisi'}${resi ? ` · No. Resi: ${resi}` : ''}.`,
  },
  delivered: {
    title: 'Pesanan Selesai & Diterima',
    note: () => 'Paket telah diterima di alamat tujuan. Terima kasih telah berbelanja!',
  },
  cancelled: {
    title: 'Pesanan Dibatalkan',
    note: () => 'Pesanan dibatalkan oleh Owner.',
  },
};

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user || user.role !== 'OWNER') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  if (!hasDatabase()) return NextResponse.json({ error: 'DB tidak terhubung' }, { status: 503 });
  await ensureSchemaAndSeed();
  const { id } = await ctx.params;
  const body = await req.json();
  const pool = getPool();

  // Ensure tracking_history_json exists on legacy DBs
  await pool.query(`
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS tracking_history_json JSONB NOT NULL DEFAULT '[]'::jsonb;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
  `);

  const cur = await pool.query('SELECT * FROM orders WHERE id = $1 LIMIT 1', [id]);
  if (!cur.rows.length) return NextResponse.json({ error: 'Pesanan tidak ditemukan' }, { status: 404 });
  const existing = cur.rows[0];

  const nextOrderStatus = body.orderStatus ?? existing.order_status;
  const nextPaymentStatus =
    body.paymentStatus ?? (nextOrderStatus === 'paid' || nextOrderStatus === 'packing' || nextOrderStatus === 'shipped' || nextOrderStatus === 'delivered' ? 'paid' : existing.payment_status);
  const nextTracking = body.trackingNumber ?? existing.tracking_number;

  const history = Array.isArray(existing.tracking_history_json) ? [...existing.tracking_history_json] : [];
  if (body.orderStatus && body.orderStatus !== existing.order_status) {
    const meta = EVENT_LABELS[body.orderStatus];
    history.push({
      status: body.orderStatus,
      title: meta ? meta.title : `Status: ${body.orderStatus}`,
      note: body.note || (meta ? meta.note(existing.courier, nextTracking) : 'Status pesanan diperbarui.'),
      timestamp: new Date().toISOString(),
    });
  }

  const { rows } = await pool.query(
    `UPDATE orders SET
       order_status = $2,
       payment_status = $3,
       tracking_number = $4,
       tracking_history_json = $5::jsonb,
       updated_at = NOW()
     WHERE id = $1 RETURNING *`,
    [id, nextOrderStatus, nextPaymentStatus, nextTracking, JSON.stringify(history)]
  );

  const updated = rows[0];
  if (body.orderStatus && body.orderStatus !== existing.order_status) {
    void sendOrderStatusEmail({
      toEmail: updated.customer_email,
      customerName: updated.customer_name,
      orderNumber: updated.order_number,
      status: updated.order_status,
      trackingNumber: updated.tracking_number,
      courier: updated.courier,
      grandTotal: Number(updated.grand_total),
    });
  }

  return NextResponse.json({ ok: true, order: updated });
}
