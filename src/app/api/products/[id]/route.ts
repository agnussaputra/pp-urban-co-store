import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { formatFriendlyError } from '@/lib/formatError';

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'OWNER') return NextResponse.json({ error: 'Hanya Owner yang dapat mengedit produk.' }, { status: 403 });
    if (!hasDatabase()) return NextResponse.json({ error: 'Database belum terhubung.' }, { status: 503 });
    await ensureSchemaAndSeed();
    const { id } = await ctx.params;
    const body = await req.json();
    const pool = getPool();
    const { rows } = await pool.query(
      `UPDATE products SET
         name = COALESCE($2, name),
         category = COALESCE($3, category),
         price = COALESCE($4, price),
         stock = COALESCE($5, stock),
         description = COALESCE($6, description),
         image_url = COALESCE($7, image_url),
         is_active = COALESCE($8, is_active)
       WHERE id = $1 RETURNING *`,
      [
        id,
        body.name ?? null,
        body.category ?? null,
        body.price ?? null,
        body.stock ?? null,
        body.description ?? null,
        body.imageUrl ?? null,
        body.isActive ?? null,
      ]
    );
    revalidatePath('/');
    return NextResponse.json({ ok: true, product: rows[0] });
  } catch (err) {
    return NextResponse.json({ error: formatFriendlyError(err, 'Gagal memperbarui produk.') }, { status: 400 });
  }
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'OWNER') return NextResponse.json({ error: 'Hanya Owner yang dapat menghapus produk.' }, { status: 403 });
    if (!hasDatabase()) return NextResponse.json({ error: 'Database belum terhubung.' }, { status: 503 });
    await ensureSchemaAndSeed();
    const { id } = await ctx.params;
    const pool = getPool();
    await pool.query('DELETE FROM products WHERE id = $1', [id]);
    revalidatePath('/');
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: formatFriendlyError(err, 'Gagal menghapus produk.') }, { status: 400 });
  }
}
