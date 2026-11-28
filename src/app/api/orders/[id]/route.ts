import { NextResponse } from 'next/server';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user || user.role !== 'OWNER') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  if (!hasDatabase()) return NextResponse.json({ error: 'DB tidak terhubung' }, { status: 503 });
  await ensureSchemaAndSeed();
  const { id } = await ctx.params;
  const body = await req.json();
  const pool = getPool();
  const { rows } = await pool.query(
    `UPDATE orders SET
       order_status = COALESCE($2, order_status),
       payment_status = COALESCE($3, payment_status),
       tracking_number = COALESCE($4, tracking_number)
     WHERE id = $1 RETURNING *`,
    [id, body.orderStatus ?? null, body.paymentStatus ?? null, body.trackingNumber ?? null]
  );
  return NextResponse.json({ ok: true, order: rows[0] });
}
