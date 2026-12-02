import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { checkRateLimit, clearRateLimit, getClientIp } from '@/lib/rateLimit';

export async function POST(req: Request) {
  if (!hasDatabase()) return NextResponse.json({ error: 'Database belum terhubung' }, { status: 503 });
  await ensureSchemaAndSeed();
  const { email, otpCode, newPassword, website } = await req.json();

  if (website && String(website).trim().length > 0) {
    return NextResponse.json({ error: 'Permintaan ditolak oleh filter keamanan.' }, { status: 400 });
  }

  const pass = String(newPassword || '');
  if (!email || !otpCode || String(otpCode).trim().length !== 6) {
    return NextResponse.json({ error: 'Email dan kode OTP 6 digit wajib diisi.' }, { status: 400 });
  }
  if (pass.length < 8 || !/[A-Za-z]/.test(pass) || !/[0-9]/.test(pass)) {
    return NextResponse.json({ error: 'Kata sandi baru minimal 8 karakter dengan kombinasi huruf dan angka.' }, { status: 400 });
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
  const { rows } = await pool.query('SELECT id, role, is_blocked FROM users WHERE LOWER(email) = $1 LIMIT 1', [emailNorm]);
  if (!rows.length) {
    return NextResponse.json({ error: 'Akun tidak ditemukan.' }, { status: 404 });
  }
  if (rows[0].role === 'OWNER') {
    return NextResponse.json(
      { error: 'Demi keamanan, akun Owner tidak dapat direset lewat halaman publik. Ubah sandi dari dalam Panel Owner.' },
      { status: 403 }
    );
  }
  if (rows[0].is_blocked) {
    return NextResponse.json({ error: 'Akun ini sedang dinonaktifkan oleh Owner.' }, { status: 403 });
  }

  const { rows: otpRows } = await pool.query(
    `SELECT id, code_hash, expires_at FROM email_otps
     WHERE LOWER(email) = $1 AND purpose = 'reset'
     ORDER BY created_at DESC LIMIT 1`,
    [emailNorm]
  );
  if (!otpRows.length) {
    return NextResponse.json({ error: 'Kode OTP tidak ditemukan. Klik "Kirim Kode OTP" terlebih dahulu.' }, { status: 400 });
  }
  if (new Date(otpRows[0].expires_at).getTime() < Date.now()) {
    return NextResponse.json({ error: 'Kode OTP sudah kedaluwarsa. Silakan minta kode baru.' }, { status: 400 });
  }
  const validOtp = await bcrypt.compare(String(otpCode).trim(), otpRows[0].code_hash);
  if (!validOtp) {
    return NextResponse.json({ error: 'Kode OTP salah. Periksa kembali 6 digit kode di emailmu.' }, { status: 400 });
  }

  clearRateLimit(limitKey);
  const hash = await bcrypt.hash(pass, 10);
  await pool.query('UPDATE users SET password_hash = $2, email_verified = TRUE WHERE id = $1', [rows[0].id, hash]);
  await pool.query('DELETE FROM email_otps WHERE id = $1', [otpRows[0].id]);
  return NextResponse.json({ ok: true, message: 'Kata sandi berhasil direset!' });
}
