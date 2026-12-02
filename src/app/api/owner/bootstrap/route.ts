import { NextResponse } from 'next/server';
import { getPool, ensureSchemaAndSeed, hasDatabase } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { INITIAL_CATALOG } from '@/lib/catalog';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'OWNER') {
      return NextResponse.json({ error: 'Akses khusus Owner.' }, { status: 403 });
    }

    if (!hasDatabase()) {
      return NextResponse.json({
        user,
        products: INITIAL_CATALOG,
        orders: [],
        claims: [],
        rfqs: [],
        vouchers: [],
        users: [],
        settings: {},
      });
    }

    const pool = getPool();
    const runQueries = async () =>
      Promise.all([
        pool.query('SELECT * FROM products ORDER BY created_at DESC'),
        pool.query('SELECT * FROM orders ORDER BY created_at DESC'),
        pool.query('SELECT * FROM warranty_claims ORDER BY created_at DESC'),
        pool.query('SELECT * FROM corporate_rfqs ORDER BY created_at DESC'),
        pool.query('SELECT key, value FROM store_settings'),
        pool.query('SELECT * FROM vouchers ORDER BY created_at DESC'),
        pool.query(`
          SELECT u.id, u.full_name, u.email, u.phone, u.role,
                 COALESCE(u.email_verified, FALSE) AS email_verified,
                 COALESCE(u.is_blocked, FALSE) AS is_blocked,
                 u.created_at,
                 (SELECT COUNT(*)::int FROM orders o WHERE o.user_id = u.id OR LOWER(o.customer_email) = LOWER(u.email)) AS order_count
          FROM users u
          ORDER BY u.created_at DESC
        `),
      ]);

    let results;
    try {
      results = await runQueries();
    } catch {
      await ensureSchemaAndSeed();
      results = await runQueries();
    }

    const [pr, or, wr, br, sr, vr, ur] = results;
    const settings: Record<string, string> = {};
    for (const r of sr.rows) {
      settings[String(r.key)] = String(r.value || '');
    }

    return NextResponse.json({
      user,
      products: pr.rows,
      orders: or.rows,
      claims: wr.rows,
      rfqs: br.rows,
      vouchers: vr.rows,
      users: ur.rows,
      settings,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal memuat data Owner.' },
      { status: 500 }
    );
  }
}
