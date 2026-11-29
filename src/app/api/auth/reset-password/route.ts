import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { checkRateLimit, clearRateLimit, getClientIp } from '@/lib/rateLimit';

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
    return NextResponse.json({ error: 'Email, nomor WhatsApp, dan kata sandi baru (min. 6 karakter) wajib diisi.' }, { status: 400 });
  }

  const emailNorm = String(email).trim().toLowerCase();
  const limitKey = `reset:${getClientIp(req)}:${emailNorm}`;
  const rl = checkRateLimit(limitKey, 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Terlalu banyak percobaan reset sandi. Coba lagi dalam ${Math.ceil(rl.retryAfterSec / 60)} menit.` },
      { status: 429 }
    );
  }

  const pool = getPool();
  const { rows } = await pool.query('SELECT id, phone FROM users WHERE LOWER(email) = $1', [emailNorm]);
  if (!rows.length) {
    return NextResponse.json({ error: 'Data email atau nomor WhatsApp tidak cocok dengan akun terdaftar.' }, { status: 400 });
  }

  const dbPhone = normalizePhone(String(rows[0].phone || ''));
  const inputPhone = normalizePhone(String(phone));
  if (!dbPhone || dbPhone !== inputPhone) {
    return NextResponse.json({ error: 'Data email atau nomor WhatsApp tidak cocok dengan akun terdaftar.' }, { status: 400 });
  }

  clearRateLimit(limitKey);
  const hash = await bcrypt.hash(String(newPassword), 10);
  await pool.query('UPDATE users SET password_hash = $2 WHERE id = $1', [rows[0].id, hash]);
  return NextResponse.json({ ok: true, message: 'Kata sandi berhasil direset!' });
}
