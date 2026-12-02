import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { createSessionCookie } from '@/lib/auth';
import { formatFriendlyError } from '@/lib/formatError';
import { checkRateLimit, clearRateLimit, getClientIp } from '@/lib/rateLimit';

const LoginSchema = z.object({
  email: z.string().trim().email('Format email tidak valid (contoh: nama@email.com).'),
  password: z.string().min(1, 'Kata sandi tidak boleh kosong.'),
});

export async function POST(req: Request) {
  try {
    if (!hasDatabase()) {
      return NextResponse.json({ error: 'Database belum terhubung. Silakan coba lagi nanti.' }, { status: 503 });
    }
    await ensureSchemaAndSeed();
    const body = LoginSchema.parse(await req.json());
    const emailLower = body.email.toLowerCase();
    const limitKey = `login:${getClientIp(req)}:${emailLower}`;

    const rl = checkRateLimit(limitKey, 6, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Terlalu banyak percobaan login gagal. Coba lagi dalam ${Math.ceil(rl.retryAfterSec / 60)} menit.` },
        { status: 429 }
      );
    }

    const pool = getPool();
    const { rows } = await pool.query('SELECT id, full_name, email, password_hash, role, COALESCE(is_blocked, FALSE) AS is_blocked FROM users WHERE LOWER(email) = $1', [
      emailLower,
    ]);
    if (!rows.length) {
      return NextResponse.json({ error: 'Email atau kata sandi salah. Silakan cek lagi atau daftar akun baru.' }, { status: 401 });
    }
    const u = rows[0];
    if (u.is_blocked) {
      return NextResponse.json({ error: 'Akun ini telah dinonaktifkan oleh Owner. Hubungi Admin jika ini kesalahan.' }, { status: 403 });
    }
    const valid = await bcrypt.compare(body.password, u.password_hash);
    if (!valid) {
      return NextResponse.json({ error: 'Email atau kata sandi salah. Klik "Lupa kata sandi?" jika kamu lupa.' }, { status: 401 });
    }

    clearRateLimit(limitKey);
    await createSessionCookie({ id: u.id, email: u.email, fullName: u.full_name, role: u.role });
    return NextResponse.json({ ok: true, user: { id: u.id, email: u.email, fullName: u.full_name, role: u.role } });
  } catch (err: unknown) {
    return NextResponse.json({ error: formatFriendlyError(err, 'Login gagal. Periksa kembali email dan kata sandimu.') }, { status: 400 });
  }
}
