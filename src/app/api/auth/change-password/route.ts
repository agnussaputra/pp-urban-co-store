import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Silakan login terlebih dahulu' }, { status: 401 });
  if (!hasDatabase()) return NextResponse.json({ error: 'Database belum terhubung' }, { status: 503 });
  await ensureSchemaAndSeed();
  const { currentPassword, newPassword } = await req.json();
  if (!currentPassword || !newPassword || String(newPassword).length < 6) {
    return NextResponse.json({ error: 'Password baru minimal 6 karakter' }, { status: 400 });
  }
  const pool = getPool();
  const { rows } = await pool.query('SELECT id, password_hash FROM users WHERE id = $1', [user.userId]);
  if (!rows.length) return NextResponse.json({ error: 'Akun tidak ditemukan' }, { status: 404 });

  const match = await bcrypt.compare(String(currentPassword), rows[0].password_hash);
  if (!match) return NextResponse.json({ error: 'Password saat ini salah' }, { status: 400 });

  const newHash = await bcrypt.hash(String(newPassword), 10);
  await pool.query('UPDATE users SET password_hash = $2 WHERE id = $1', [user.userId, newHash]);
  return NextResponse.json({ ok: true, message: 'Password berhasil diperbarui!' });
}
