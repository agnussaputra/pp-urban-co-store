import { NextResponse } from 'next/server';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { formatFriendlyError } from '@/lib/formatError';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

const ALLOWED_IMG_PREFIX = /^data:image\/(jpeg|jpg|png|webp);base64,/i;
const MAX_PROOF_LEN = 3_800_000; // ~2.8MB decoded image

export async function POST(req: Request) {
  const rl = checkRateLimit(`proof:${getClientIp(req)}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Terlalu banyak percobaan unggah. Coba beberapa menit lagi.' }, { status: 429 });
  }
  try {
    if (!hasDatabase()) return NextResponse.json({ error: 'Database belum terhubung.' }, { status: 503 });
    await ensureSchemaAndSeed();
    const { orderNumber, proofImageUrl } = await req.json();
    const proof = String(proofImageUrl || '').trim();
    if (!orderNumber || !proof) {
      return NextResponse.json({ error: 'Nomor pesanan dan foto bukti transfer wajib diisi.' }, { status: 400 });
    }
    if (!ALLOWED_IMG_PREFIX.test(proof)) {
      return NextResponse.json({ error: 'Format file tidak didukung. Gunakan foto JPG, PNG, atau WebP.' }, { status: 400 });
    }
    if (proof.length > MAX_PROOF_LEN) {
      return NextResponse.json({ error: 'Ukuran foto bukti terlalu besar (maksimal 2,5 MB).' }, { status: 400 });
    }
    const pool = getPool();
    const { rows } = await pool.query(
      `UPDATE orders
       SET payment_proof_url = $2, payment_status = 'waiting_verification'
       WHERE UPPER(order_number) = UPPER($1)
       RETURNING id, order_number, payment_status, order_status, payment_proof_url`,
      [String(orderNumber).trim(), proof]
    );
    if (!rows.length) return NextResponse.json({ error: 'Nomor pesanan tidak ditemukan.' }, { status: 404 });
    return NextResponse.json({ ok: true, order: rows[0] });
  } catch (err) {
    return NextResponse.json({ error: formatFriendlyError(err, 'Gagal mengunggah bukti pembayaran.') }, { status: 400 });
  }
}
