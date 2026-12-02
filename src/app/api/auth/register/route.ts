import { NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { createSessionCookie } from '@/lib/auth';
import { formatFriendlyError } from '@/lib/formatError';

const RegisterSchema = z.object({
  fullName: z.string().trim().min(2, 'Nama lengkap terlalu pendek (minimal 2 huruf).'),
  email: z.string().trim().email('Format email tidak valid (contoh: nama@email.com).'),
  phone: z.string().trim().min(9, 'Nomor WhatsApp terlalu pendek (minimal 9 angka).'),
  password: z
    .string()
    .min(8, 'Kata sandi minimal 8 karakter.')
    .regex(/[A-Za-z]/, 'Kata sandi harus mengandung huruf.')
    .regex(/[0-9]/, 'Kata sandi harus mengandung angka.'),
  otpCode: z.string().trim().length(6, 'Masukkan kode OTP 6 digit dari emailmu.'),
  website: z.string().optional(), // anti-bot honeypot
});

export async function POST(req: Request) {
  const rl = checkRateLimit(`register:${getClientIp(req)}`, 8, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Terlalu banyak permintaan. Coba lagi beberapa menit lagi.' }, { status: 429 });
  }
  try {
    if (!hasDatabase()) {
      return NextResponse.json({ error: 'Database belum terhubung. Silakan coba lagi nanti.' }, { status: 503 });
    }
    await ensureSchemaAndSeed();
    const body = RegisterSchema.parse(await req.json());
    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json({ error: 'Permintaan ditolak oleh filter keamanan.' }, { status: 400 });
    }

    const emailNorm = body.email.toLowerCase();
    const pool = getPool();

    // Verify 6-digit OTP
    const { rows: otpRows } = await pool.query(
      `SELECT id, code_hash, expires_at FROM email_otps
       WHERE LOWER(email) = $1 AND purpose = 'register'
       ORDER BY created_at DESC LIMIT 1`,
      [emailNorm]
    );
    if (!otpRows.length) {
      return NextResponse.json({ error: 'Kode OTP tidak ditemukan. Klik "Kirim Kode OTP" terlebih dahulu.' }, { status: 400 });
    }
    if (new Date(otpRows[0].expires_at).getTime() < Date.now()) {
      return NextResponse.json({ error: 'Kode OTP sudah kedaluwarsa. Silakan kirim ulang kode baru.' }, { status: 400 });
    }
    const validOtp = await bcrypt.compare(body.otpCode, otpRows[0].code_hash);
    if (!validOtp) {
      return NextResponse.json({ error: 'Kode OTP salah. Periksa kembali 6 digit kode di emailmu.' }, { status: 400 });
    }

    const hash = await bcrypt.hash(body.password, 10);
    const { rows } = await pool.query(
      `INSERT INTO users (full_name, email, phone, password_hash, role, email_verified)
       VALUES ($1, $2, $3, $4, 'CUSTOMER', TRUE)
       RETURNING id, full_name, email, role`,
      [body.fullName, emailNorm, body.phone, hash]
    );

    await pool.query('DELETE FROM email_otps WHERE id = $1', [otpRows[0].id]);

    const u = rows[0];
    await createSessionCookie({ id: u.id, email: u.email, fullName: u.full_name, role: u.role });
    return NextResponse.json({ ok: true, user: { id: u.id, email: u.email, fullName: u.full_name, role: u.role } });
  } catch (err: unknown) {
    const friendly = formatFriendlyError(err, 'Pendaftaran gagal. Periksa kembali data yang kamu isi.');
    const status = friendly.includes('sudah terdaftar') ? 409 : 400;
    return NextResponse.json({ error: friendly }, { status });
  }
}
