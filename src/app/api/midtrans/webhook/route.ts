import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { sendOrderStatusEmail } from '@/lib/mailer';

export async function POST(req: Request) {
  try {
    if (!hasDatabase()) {
      return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
    }
    const serverKey = (process.env.MIDTRANS_SERVER_KEY || '').trim();
    if (!serverKey) {
      return NextResponse.json({ error: 'MIDTRANS_SERVER_KEY not configured' }, { status: 500 });
    }

    const body = await req.json();
    const orderId = String(body.order_id || '');
    const statusCode = String(body.status_code || '');
    const grossAmount = String(body.gross_amount || '');
    const signatureKey = String(body.signature_key || '');
    const transactionStatus = String(body.transaction_status || '');
    const fraudStatus = String(body.fraud_status || '');
    const paymentType = String(body.payment_type || 'midtrans').toUpperCase();

    if (!orderId || !statusCode || !grossAmount || !signatureKey) {
      return NextResponse.json({ error: 'Invalid Midtrans payload' }, { status: 400 });
    }

    const expectedSig = crypto
      .createHash('sha512')
      .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
      .digest('hex');

    if (expectedSig !== signatureKey) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 403 });
    }

    let nextOrderStatus: string | null = null;
    let nextPaymentStatus: string | null = null;
    let eventTitle = '';
    let eventNote = '';

    if (transactionStatus === 'settlement' || (transactionStatus === 'capture' && fraudStatus === 'accept')) {
      nextOrderStatus = 'paid';
      nextPaymentStatus = 'paid';
      eventTitle = 'Pembayaran Lunas Otomatis (Midtrans)';
      eventNote = `Pembayaran via ${paymentType} terverifikasi otomatis oleh sistem Midtrans.`;
    } else if (transactionStatus === 'deny' || transactionStatus === 'expire' || transactionStatus === 'cancel') {
      nextOrderStatus = 'cancelled';
      nextPaymentStatus = 'cancelled';
      eventTitle = 'Pembayaran Dibatalkan / Kedaluwarsa';
      eventNote = `Status Midtrans: ${transactionStatus}.`;
    }

    if (nextOrderStatus && nextPaymentStatus) {
      await ensureSchemaAndSeed();
      const pool = getPool();
      await pool.query(`
        ALTER TABLE orders ADD COLUMN IF NOT EXISTS tracking_history_json JSONB NOT NULL DEFAULT '[]'::jsonb;
        ALTER TABLE orders ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
      `);
      const cur = await pool.query('SELECT * FROM orders WHERE order_number = $1 LIMIT 1', [orderId]);
      if (cur.rows.length) {
        const existing = cur.rows[0];
        const history = Array.isArray(existing.tracking_history_json) ? [...existing.tracking_history_json] : [];
        if (existing.order_status !== nextOrderStatus) {
          history.push({
            status: nextOrderStatus,
            title: eventTitle,
            note: eventNote,
            timestamp: new Date().toISOString(),
          });
          const { rows } = await pool.query(
            `UPDATE orders
             SET order_status = $1,
                 payment_status = $2,
                 tracking_history_json = $3::jsonb,
                 updated_at = NOW()
             WHERE id = $4 RETURNING *`,
            [nextOrderStatus, nextPaymentStatus, JSON.stringify(history), existing.id]
          );
          const updated = rows[0];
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
      }
    }

    return NextResponse.json({ ok: true, order_id: orderId, status: nextOrderStatus || transactionStatus });
  } catch (err) {
    console.error('[Midtrans Webhook Error]:', err);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
