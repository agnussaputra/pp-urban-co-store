import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('62')) return '0' + digits.slice(2);
  return digits;
}

export async function POST(req: Request) {
  if (!hasDatabase()) return NextResponse.json({ error: 'Database belum terhubung' }, { status: 503 });
  await ensureSchemaAndSeed();
  const { email, phone, newPassword } = await req.json();
  if (!email || !phone || !newPassword || String(newPassword).length < 6) {
    return NextResponse.json({ error: 'Email, nomor WhatsApp, dan kata sandi baru (min. 6 karakter) wajib diisi' }, { status: 400 });
  }

  const pool = getPool();
  const { rows } = await pool.query('SELECT id, phone FROM users WHERE LOWER(email) = LOWER($1)', [String(email).trim()]);
  if (!rows.length) {
    return NextResponse.json({ error: 'Email tidak ditemukan di sistem' }, { status: 404 });
  }

  const dbPhone = normalizePhone(String(rows[0].phone || ''));
  const inputPhone = normalizePhone(String(phone));
  if (!dbPhone || dbPhone !== inputPhone) {
    return NextResponse.json({ error: 'Nomor WhatsApp tidak cocok dengan data akun terdaftar' }, { status: 400 });
  }

  const hash = await bcrypt.hash(String(newPassword), 10);
  await pool.query('UPDATE users SET password_hash = $2 WHERE id = $1', [rows[0].id, hash]);
  return NextResponse.json({ ok: true, message: 'Kata sandi berhasil direset!' });
}
