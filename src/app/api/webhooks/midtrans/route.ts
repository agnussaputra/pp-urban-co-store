import { NextResponse } from 'next/server';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';

export async function POST(req: Request) {
  try {
    if (!hasDatabase()) return NextResponse.json({ ok: false }, { status: 503 });
    await ensureSchemaAndSeed();
    const payload = await req.json();
    const orderId = payload.order_id;
    const status = payload.transaction_status;
    if (!orderId) return NextResponse.json({ ok: false }, { status: 400 });

    const pool = getPool();
    if (status === 'settlement' || status === 'capture') {
      await pool.query(
        `UPDATE orders SET payment_status = 'paid', order_status = 'paid' WHERE order_number = $1`,
        [orderId]
      );
    } else if (status === 'expire' || status === 'cancel' || status === 'deny') {
      await pool.query(
        `UPDATE orders SET payment_status = 'failed', order_status = 'cancelled' WHERE order_number = $1`,
        [orderId]
      );
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
