import { NextResponse } from 'next/server';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  try {
    if (hasDatabase()) {
      const pool = getPool();
      let ownerExists = false;
      try {
        const { rows } = await pool.query("SELECT id FROM users WHERE role = 'OWNER' LIMIT 1");
        ownerExists = rows.length > 0;
      } catch {
        ownerExists = false;
      }
      if (ownerExists) {
        const user = await getSessionUser();
        if (!user || user.role !== 'OWNER') {
          return NextResponse.json(
            { ok: false, error: 'Akses ditolak. Endpoint setup hanya dapat dijalankan oleh Owner.' },
            { status: 403 }
          );
        }
      }
    }
    const res = await ensureSchemaAndSeed(true);
    return NextResponse.json({ ok: true, ...res });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : 'Setup gagal' }, { status: 500 });
  }
}
