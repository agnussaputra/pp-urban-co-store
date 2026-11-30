import { NextResponse } from 'next/server';
import { getPool, ensureSchemaAndSeed, hasDatabase } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Silakan masuk terlebih dahulu.' }, { status: 401 });
    }

    if (!hasDatabase()) {
      return NextResponse.json({
        profile: { id: user.id, fullName: user.fullName, email: user.email, phone: '', role: user.role },
        orders: [],
        addresses: [],
      });
    }

    const pool = getPool();
    const runQueries = async () =>
      Promise.all([
        pool.query('SELECT id, full_name, email, phone, role FROM users WHERE id = $1 LIMIT 1', [user.id]),
        pool.query(
          'SELECT id, order_number, grand_total, order_status, payment_status, tracking_number, created_at FROM orders WHERE user_id = $1 OR LOWER(customer_email) = LOWER($2) ORDER BY created_at DESC LIMIT 30',
          [user.id, user.email]
        ),
        pool.query(
          'SELECT id, label, recipient_name, phone, full_address, is_primary FROM user_addresses WHERE user_id = $1 ORDER BY is_primary DESC, created_at DESC',
          [user.id]
        ),
      ]);

    let results;
    try {
      results = await runQueries();
    } catch {
      await ensureSchemaAndSeed();
      results = await runQueries();
    }

    const [uRes, oRes, aRes] = results;
    const row = uRes.rows[0];
    const profile = row
      ? {
          id: row.id,
          fullName: row.full_name,
          email: row.email,
          phone: row.phone || '',
          role: row.role,
        }
      : { id: user.id, fullName: user.fullName, email: user.email, phone: '', role: user.role };

    return NextResponse.json({
      profile,
      orders: oRes.rows,
      addresses: aRes.rows,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal memuat akun.' },
      { status: 500 }
    );
  }
}
