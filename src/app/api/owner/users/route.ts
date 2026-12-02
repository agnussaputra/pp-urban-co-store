import { NextResponse } from 'next/server';
import { getPool, ensureSchemaAndSeed, hasDatabase } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== 'OWNER') {
    return NextResponse.json({ error: 'Akses khusus Owner.' }, { status: 403 });
  }
  if (!hasDatabase()) return NextResponse.json({ users: [] });
  await ensureSchemaAndSeed();
  const pool = getPool();
  const { rows } = await pool.query(`
    SELECT u.id, u.full_name, u.email, u.phone, u.role,
           COALESCE(u.email_verified, FALSE) AS email_verified,
           COALESCE(u.is_blocked, FALSE) AS is_blocked,
           u.created_at,
           (SELECT COUNT(*)::int FROM orders o WHERE o.user_id = u.id OR LOWER(o.customer_email) = LOWER(u.email)) AS order_count
    FROM users u
    ORDER BY u.created_at DESC
  `);
  return NextResponse.json({ users: rows });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'OWNER') {
    return NextResponse.json({ error: 'Akses khusus Owner.' }, { status: 403 });
  }
  if (!hasDatabase()) return NextResponse.json({ error: 'Database belum terhubung.' }, { status: 503 });
  const { id, is_blocked } = await req.json();
  if (!id || typeof is_blocked !== 'boolean') {
    return NextResponse.json({ error: 'Data pengguna tidak valid.' }, { status: 400 });
  }
  if (id === user.id) {
    return NextResponse.json({ error: 'Akun Owner sendiri tidak dapat diblokir.' }, { status: 400 });
  }
  const pool = getPool();
  await pool.query("UPDATE users SET is_blocked = $2 WHERE id = $1 AND role <> 'OWNER'", [id, is_blocked]);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'OWNER') {
    return NextResponse.json({ error: 'Akses khusus Owner.' }, { status: 403 });
  }
  if (!hasDatabase()) return NextResponse.json({ error: 'Database belum terhubung.' }, { status: 503 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id || id === user.id) {
    return NextResponse.json({ error: 'Tidak dapat menghapus akun Owner.' }, { status: 400 });
  }
  const pool = getPool();
  await pool.query("DELETE FROM users WHERE id = $1 AND role <> 'OWNER'", [id]);
  return NextResponse.json({ ok: true });
}
