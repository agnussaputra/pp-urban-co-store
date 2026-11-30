import { NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  if (!hasDatabase()) return NextResponse.json({ claims: [] });
  await ensureSchemaAndSeed();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ claims: [] });
  const pool = getPool();
  const { rows } =
    user.role === 'OWNER'
      ? await pool.query('SELECT * FROM warranty_claims ORDER BY created_at DESC')
      : await pool.query('SELECT * FROM warranty_claims WHERE customer_email = $1 ORDER BY created_at DESC', [user.email]);
  return NextResponse.json({ claims: rows });
}

export async function POST(req: Request) {
  const rl = checkRateLimit(`warranty:${getClientIp(req)}`, 8, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Terlalu banyak permintaan. Coba lagi beberapa menit lagi.' }, { status: 429 });
  }
  if (!hasDatabase()) return NextResponse.json({ error: 'Database belum terhubung' }, { status: 503 });
  await ensureSchemaAndSeed();
  const body = await req.json();
  const claimNo = `WRT-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(100 + Math.random() * 899)}`;
  const pool = getPool();
  const { rows } = await pool.query(
    `INSERT INTO warranty_claims (claim_number, order_number, customer_name, customer_email, product_name, damage_type, description)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [claimNo, body.orderNumber, body.customerName, body.customerEmail, body.productName, body.damageType, body.description]
  );
  return NextResponse.json({ ok: true, claim: rows[0] }, { status: 201 });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'OWNER') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  if (!hasDatabase()) return NextResponse.json({ error: 'DB tidak terhubung' }, { status: 503 });
  const body = await req.json();
  const voucher = body.status === 'irreparable_voucher_35' ? `WRT35-${Math.floor(1000 + Math.random() * 8999)}` : null;
  const pool = getPool();
  const { rows } = await pool.query(
    `UPDATE warranty_claims SET status = $2, voucher_code = COALESCE($3, voucher_code) WHERE id = $1 RETURNING *`,
    [body.id, body.status, voucher]
  );
  return NextResponse.json({ ok: true, claim: rows[0] });
}
