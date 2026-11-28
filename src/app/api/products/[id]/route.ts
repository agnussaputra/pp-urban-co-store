import { NextResponse } from 'next/server';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user || user.role !== 'OWNER') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  if (!hasDatabase()) return NextResponse.json({ error: 'Database belum terhubung' }, { status: 503 });
  await ensureSchemaAndSeed();
  const { id } = await ctx.params;
  const body = await req.json();
  const pool = getPool();
  const { rows } = await pool.query(
    `UPDATE products SET
       price = COALESCE($2, price),
       stock = COALESCE($3, stock),
       is_active = COALESCE($4, is_active)
     WHERE id = $1 RETURNING *`,
    [id, body.price ?? null, body.stock ?? null, body.isActive ?? null]
  );
  return NextResponse.json({ ok: true, product: rows[0] });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user || user.role !== 'OWNER') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  if (!hasDatabase()) return NextResponse.json({ error: 'Database belum terhubung' }, { status: 503 });
  await ensureSchemaAndSeed();
  const { id } = await ctx.params;
  const pool = getPool();
  await pool.query('DELETE FROM products WHERE id = $1', [id]);
  return NextResponse.json({ ok: true });
}
