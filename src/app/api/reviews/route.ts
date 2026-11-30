import { NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';

export async function GET(req: Request) {
  if (!hasDatabase()) return NextResponse.json({ reviews: [] });
  await ensureSchemaAndSeed();
  const { searchParams } = new URL(req.url);
  const productId = searchParams.get('productId');
  if (!productId) return NextResponse.json({ reviews: [] });
  const pool = getPool();
  const { rows } = await pool.query(
    `SELECT id, reviewer_name, rating, comment, created_at
     FROM product_reviews
     WHERE product_id = $1
     ORDER BY created_at DESC`,
    [productId]
  );
  return NextResponse.json({ reviews: rows });
}

export async function POST(req: Request) {
  const rl = checkRateLimit(`reviews:${getClientIp(req)}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Terlalu banyak permintaan. Coba lagi beberapa menit lagi.' }, { status: 429 });
  }
  if (!hasDatabase()) return NextResponse.json({ error: 'Database belum terhubung' }, { status: 503 });
  await ensureSchemaAndSeed();
  const { productId, reviewerName, rating, comment } = await req.json();
  if (!productId || !reviewerName || !comment) {
    return NextResponse.json({ error: 'Nama dan ulasan wajib diisi' }, { status: 400 });
  }
  const safeRating = Math.min(5, Math.max(1, Number(rating) || 5));
  const pool = getPool();
  const { rows } = await pool.query(
    `INSERT INTO product_reviews (product_id, reviewer_name, rating, comment)
     VALUES ($1, $2, $3, $4)
     RETURNING id, reviewer_name, rating, comment, created_at`,
    [productId, String(reviewerName).trim(), safeRating, String(comment).trim()]
  );
  return NextResponse.json({ ok: true, review: rows[0] }, { status: 201 });
}
