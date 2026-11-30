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
  password: z.string().min(6, 'Kata sandi terlalu pendek (minimal 6 karakter).'),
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
    const pool = getPool();
    const hash = await bcrypt.hash(body.password, 10);

    const { rows } = await pool.query(
      `INSERT INTO users (full_name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, 'CUSTOMER')
       RETURNING id, full_name, email, role`,
      [body.fullName, body.email.toLowerCase(), body.phone, hash]
    );
    const u = rows[0];
    await createSessionCookie({ id: u.id, email: u.email, fullName: u.full_name, role: u.role });
    return NextResponse.json({ ok: true, user: { id: u.id, email: u.email, fullName: u.full_name, role: u.role } });
  } catch (err: unknown) {
    const friendly = formatFriendlyError(err, 'Pendaftaran gagal. Periksa kembali data yang kamu isi.');
    const status = friendly.includes('sudah terdaftar') ? 409 : 400;
    return NextResponse.json({ error: friendly }, { status });
  }
}
