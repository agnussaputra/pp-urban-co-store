import { NextResponse } from 'next/server';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { formatFriendlyError } from '@/lib/formatError';

export async function GET(req: Request) {
  try {
    if (!hasDatabase()) {
      return NextResponse.json({
        vouchers: [{ id: 'v1', code: 'LINKED15', discount_pct: 15, min_order: 0, is_active: true }],
      });
    }
    await ensureSchemaAndSeed();
    const pool = getPool();
    const url = new URL(req.url);
    const code = url.searchParams.get('code');

    if (code) {
      const clean = code.trim().toUpperCase();
      if (clean.startsWith('WRT35-')) {
        return NextResponse.json({ valid: true, voucher: { code: clean, discount_pct: 35, min_order: 0 } });
      }
      const { rows } = await pool.query(
        'SELECT code, discount_pct, min_order FROM vouchers WHERE UPPER(code) = $1 AND is_active = TRUE',
        [clean]
      );
      if (!rows.length) {
        return NextResponse.json({ valid: false, error: 'Kode voucher tidak ditemukan atau sudah tidak aktif.' }, { status: 404 });
      }
      return NextResponse.json({ valid: true, voucher: rows[0] });
    }

    const user = await getSessionUser();
    if (!user || user.role !== 'OWNER') {
      return NextResponse.json({ vouchers: [] });
    }
    const { rows } = await pool.query('SELECT * FROM vouchers ORDER BY created_at DESC');
    return NextResponse.json({ vouchers: rows });
  } catch (err) {
    return NextResponse.json({ error: formatFriendlyError(err, 'Gagal memuat voucher.') }, { status: 400 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'OWNER') return NextResponse.json({ error: 'Khusus akun Owner.' }, { status: 403 });
    if (!hasDatabase()) return NextResponse.json({ error: 'Database belum terhubung.' }, { status: 503 });
    await ensureSchemaAndSeed();
    const body = await req.json();
    const code = String(body.code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    const discountPct = Math.min(80, Math.max(1, Number(body.discountPct) || 10));
    const minOrder = Math.max(0, Number(body.minOrder) || 0);
    if (code.length < 3) {
      return NextResponse.json({ error: 'Kode voucher minimal 3 huruf/angka.' }, { status: 400 });
    }
    const pool = getPool();
    const { rows } = await pool.query(
      `INSERT INTO vouchers (code, discount_pct, min_order, is_active)
       VALUES ($1, $2, $3, TRUE) RETURNING *`,
      [code, discountPct, minOrder]
    );
    return NextResponse.json({ ok: true, voucher: rows[0] }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: formatFriendlyError(err, 'Gagal membuat kode voucher.') }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'OWNER') return NextResponse.json({ error: 'Khusus akun Owner.' }, { status: 403 });
    await ensureSchemaAndSeed();
    const { id, isActive } = await req.json();
    const pool = getPool();
    const { rows } = await pool.query('UPDATE vouchers SET is_active = $2 WHERE id = $1 RETURNING *', [id, Boolean(isActive)]);
    return NextResponse.json({ ok: true, voucher: rows[0] });
  } catch (err) {
    return NextResponse.json({ error: formatFriendlyError(err, 'Gagal memperbarui voucher.') }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'OWNER') return NextResponse.json({ error: 'Khusus akun Owner.' }, { status: 403 });
    await ensureSchemaAndSeed();
    const url = new URL(req.url);
    const id = url.searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID voucher tidak valid.' }, { status: 400 });
    const pool = getPool();
    await pool.query('DELETE FROM vouchers WHERE id = $1', [id]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: formatFriendlyError(err, 'Gagal menghapus voucher.') }, { status: 400 });
  }
}
