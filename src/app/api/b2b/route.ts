import { NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  if (!hasDatabase()) return NextResponse.json({ rfqs: [] });
  await ensureSchemaAndSeed();
  const user = await getSessionUser();
  if (!user || user.role !== 'OWNER') return NextResponse.json({ rfqs: [] });
  const pool = getPool();
  const { rows } = await pool.query('SELECT * FROM corporate_rfqs ORDER BY created_at DESC');
  return NextResponse.json({ rfqs: rows });
}

export async function POST(req: Request) {
  const rl = checkRateLimit(`b2b:${getClientIp(req)}`, 8, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Terlalu banyak permintaan. Coba lagi beberapa menit lagi.' }, { status: 429 });
  }
  if (!hasDatabase()) return NextResponse.json({ error: 'Database belum terhubung' }, { status: 503 });
  await ensureSchemaAndSeed();
  const body = await req.json();
  const rfqNo = `RFQ-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(100 + Math.random() * 899)}`;
  const pool = getPool();
  const { rows } = await pool.query(
    `INSERT INTO corporate_rfqs (rfq_number, company_name, pic_name, pic_email, product_name, qty, unit_price, total_estimate, note)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
    [rfqNo, body.companyName, body.picName, body.picEmail, body.productName, body.qty, body.unitPrice, body.totalEstimate, body.note || '']
  );
  return NextResponse.json({ ok: true, rfq: rows[0] }, { status: 201 });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'OWNER') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const body = await req.json();
  const pool = getPool();
  const { rows } = await pool.query('UPDATE corporate_rfqs SET status = $2 WHERE id = $1 RETURNING *', [body.id, body.status]);
  return NextResponse.json({ ok: true, rfq: rows[0] });
}
