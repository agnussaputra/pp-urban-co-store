import { NextResponse } from 'next/server';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { formatFriendlyError } from '@/lib/formatError';

export async function POST(req: Request) {
  try {
    if (!hasDatabase()) return NextResponse.json({ error: 'Database belum terhubung.' }, { status: 503 });
    await ensureSchemaAndSeed();
    const { orderNumber, proofImageUrl } = await req.json();
    if (!orderNumber || !proofImageUrl) {
      return NextResponse.json({ error: 'Nomor pesanan dan foto bukti transfer wajib diisi.' }, { status: 400 });
    }
    const pool = getPool();
    const { rows } = await pool.query(
      `UPDATE orders
       SET payment_proof_url = $2, payment_status = 'waiting_verification'
       WHERE UPPER(order_number) = UPPER($1)
       RETURNING id, order_number, payment_status, order_status, payment_proof_url`,
      [String(orderNumber).trim(), String(proofImageUrl)]
    );
    if (!rows.length) return NextResponse.json({ error: 'Nomor pesanan tidak ditemukan.' }, { status: 404 });
    return NextResponse.json({ ok: true, order: rows[0] });
  } catch (err) {
    return NextResponse.json({ error: formatFriendlyError(err, 'Gagal mengunggah bukti pembayaran.') }, { status: 400 });
  }
}
