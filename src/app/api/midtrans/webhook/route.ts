import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';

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

    let nextStatus: string | null = null;
    if (transactionStatus === 'settlement' || (transactionStatus === 'capture' && fraudStatus === 'accept')) {
      nextStatus = 'PAID';
    } else if (transactionStatus === 'pending') {
      nextStatus = 'PENDING_PAYMENT';
    } else if (transactionStatus === 'deny' || transactionStatus === 'expire' || transactionStatus === 'cancel') {
      nextStatus = 'CANCELLED';
    }

    if (nextStatus) {
      await ensureSchemaAndSeed();
      const pool = getPool();
      await pool.query('UPDATE orders SET status = $1 WHERE order_number = $2', [nextStatus, orderId]);
    }

    return NextResponse.json({ ok: true, order_id: orderId, status: nextStatus || transactionStatus });
  } catch (err) {
    console.error('[Midtrans Webhook Error]:', err);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
