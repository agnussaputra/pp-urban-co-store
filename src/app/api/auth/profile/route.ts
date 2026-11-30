import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getPool, ensureSchemaAndSeed, hasDatabase } from '@/lib/db';
import { getSessionUser, createSessionCookie } from '@/lib/auth';
import { formatFriendlyError } from '@/lib/formatError';

const ProfileSchema = z.object({
  fullName: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter').max(150),
  email: z.string().trim().email('Format email tidak valid').max(191),
  phone: z.string().trim().min(8, 'Nomor WhatsApp minimal 8 digit').max(40).optional().or(z.literal('')),
});

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Silakan masuk terlebih dahulu.' }, { status: 401 });
    if (!hasDatabase()) {
      return NextResponse.json({
        profile: { id: user.id, fullName: user.fullName, email: user.email, phone: '', role: user.role },
      });
    }
    await ensureSchemaAndSeed();
    const pool = getPool();
    const { rows } = await pool.query(
      'SELECT id, full_name, email, phone, role, created_at FROM users WHERE id = $1',
      [user.id]
    );
    if (!rows.length) return NextResponse.json({ error: 'Pengguna tidak ditemukan.' }, { status: 404 });
    const row = rows[0];
    return NextResponse.json({
      profile: {
        id: row.id,
        fullName: row.full_name,
        email: row.email,
        phone: row.phone || '',
        role: row.role,
        createdAt: row.created_at,
      },
    });
  } catch (err) {
    return NextResponse.json({ error: formatFriendlyError(err) }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Silakan masuk terlebih dahulu.' }, { status: 401 });
    if (!hasDatabase()) return NextResponse.json({ error: 'Database belum terhubung.' }, { status: 503 });

    const body = await req.json();
    const parsed = ProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: formatFriendlyError(parsed.error) }, { status: 400 });
    }

    const { fullName, email, phone } = parsed.data;
    const normalizedEmail = email.toLowerCase();

    await ensureSchemaAndSeed();
    const pool = getPool();

    const dup = await pool.query('SELECT id FROM users WHERE LOWER(email) = $1 AND id <> $2', [normalizedEmail, user.id]);
    if (dup.rows.length > 0) {
      return NextResponse.json({ error: 'Email tersebut sudah digunakan oleh akun lain.' }, { status: 409 });
    }

    const { rows } = await pool.query(
      'UPDATE users SET full_name = $1, email = $2, phone = $3 WHERE id = $4 RETURNING id, full_name, email, phone, role',
      [fullName, normalizedEmail, phone || null, user.id]
    );
    if (!rows.length) return NextResponse.json({ error: 'Akun tidak ditemukan.' }, { status: 404 });

    const updated = rows[0];
    await createSessionCookie({
      id: updated.id,
      email: updated.email,
      fullName: updated.full_name,
      role: updated.role === 'OWNER' ? 'OWNER' : 'CUSTOMER',
    });

    return NextResponse.json({
      profile: {
        id: updated.id,
        fullName: updated.full_name,
        email: updated.email,
        phone: updated.phone || '',
        role: updated.role,
      },
    });
  } catch (err) {
    return NextResponse.json({ error: formatFriendlyError(err) }, { status: 500 });
  }
}
