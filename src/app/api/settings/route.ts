import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  if (!hasDatabase()) {
    return NextResponse.json({
      settings: {
        bank_name: 'BCA',
        bank_account: '1234-5678-90',
        bank_holder: 'P&P Urban Co. (Agnus Saputra)',
        whatsapp_admin: '6281234567890',
        qris_image_url: '',
        hero_slide_1: '',
        hero_slide_2: '',
        hero_slide_3: '',
      },
    });
  }
  await ensureSchemaAndSeed();
  const pool = getPool();
  const { rows } = await pool.query('SELECT key, value FROM store_settings');
  const settings: Record<string, string> = {};
  for (const r of rows) settings[r.key] = r.value;
  return NextResponse.json({ settings });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'OWNER') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  if (!hasDatabase()) return NextResponse.json({ error: 'Database belum terhubung' }, { status: 503 });
  await ensureSchemaAndSeed();
  const body = await req.json();
  const allowed = [
    'bank_name',
    'bank_account',
    'bank_holder',
    'whatsapp_admin',
    'qris_image_url',
    'hero_slide_1',
    'hero_slide_2',
    'hero_slide_3',
    'promo_bar_text',
  ];
  const pool = getPool();
  for (const k of allowed) {
    if (typeof body[k] === 'string') {
      await pool.query(
        `INSERT INTO store_settings (key, value, updated_at) VALUES ($1, $2, NOW())
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
        [k, body[k]]
      );
    }
  }
  revalidatePath('/');
  return NextResponse.json({ ok: true });
}
