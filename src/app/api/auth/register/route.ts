import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { createSessionCookie } from '@/lib/auth';

const RegisterSchema = z.object({
  fullName: z.string().min(2, 'Nama minimal 2 karakter'),
  email: z.string().email('Format email tidak valid'),
  phone: z.string().min(9, 'Nomor WhatsApp tidak valid'),
  password: z.string().min(6, 'Kata sandi minimal 6 karakter'),
});

export async function POST(req: Request) {
  try {
    if (!hasDatabase()) {
      return NextResponse.json({ error: 'Database belum terhubung. Pasang DATABASE_URL Supabase di Vercel.' }, { status: 503 });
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
    const msg = err instanceof Error ? err.message : 'Registrasi gagal';
    if (msg.includes('unique')) return NextResponse.json({ error: 'Email sudah terdaftar. Silakan login.' }, { status: 409 });
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
