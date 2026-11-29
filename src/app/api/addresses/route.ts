import { NextResponse } from 'next/server';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { formatFriendlyError } from '@/lib/formatError';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ addresses: [] });
    if (!hasDatabase()) return NextResponse.json({ addresses: [] });
    await ensureSchemaAndSeed();
    const pool = getPool();
    const { rows } = await pool.query(
      'SELECT * FROM user_addresses WHERE user_id = $1 ORDER BY is_primary DESC, created_at DESC',
      [user.id]
    );
    return NextResponse.json({ addresses: rows });
  } catch (err) {
    return NextResponse.json({ addresses: [], error: formatFriendlyError(err, 'Gagal memuat alamat tersimpan.') }, { status: 400 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Silakan login terlebih dahulu.' }, { status: 401 });
    if (!hasDatabase()) return NextResponse.json({ error: 'Database belum terhubung.' }, { status: 503 });
    await ensureSchemaAndSeed();
    const body = await req.json();
    const label = String(body.label || 'Rumah').trim();
    const recipientName = String(body.recipientName || '').trim();
    const phone = String(body.phone || '').trim();
    const fullAddress = String(body.fullAddress || '').trim();

    if (recipientName.length < 2) return NextResponse.json({ error: 'Nama penerima terlalu pendek (minimal 2 huruf).' }, { status: 400 });
    if (phone.length < 9) return NextResponse.json({ error: 'Nomor WhatsApp terlalu pendek (minimal 9 angka).' }, { status: 400 });
    if (fullAddress.length < 8) return NextResponse.json({ error: 'Alamat lengkap terlalu pendek (minimal 8 karakter).' }, { status: 400 });

    const pool = getPool();
    const { rows: existing } = await pool.query('SELECT COUNT(*)::int AS cnt FROM user_addresses WHERE user_id = $1', [user.id]);
    const makePrimary = Boolean(body.isPrimary) || existing[0].cnt === 0;

    if (makePrimary) {
      await pool.query('UPDATE user_addresses SET is_primary = FALSE WHERE user_id = $1', [user.id]);
    }

    const { rows } = await pool.query(
      `INSERT INTO user_addresses (user_id, label, recipient_name, phone, full_address, is_primary)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [user.id, label, recipientName, phone, fullAddress, makePrimary]
    );
    return NextResponse.json({ ok: true, address: rows[0] }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: formatFriendlyError(err, 'Gagal menyimpan alamat.') }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Silakan login terlebih dahulu.' }, { status: 401 });
    await ensureSchemaAndSeed();
    const { id } = await req.json();
    const pool = getPool();
    await pool.query('UPDATE user_addresses SET is_primary = FALSE WHERE user_id = $1', [user.id]);
    const { rows } = await pool.query(
      'UPDATE user_addresses SET is_primary = TRUE WHERE id = $1 AND user_id = $2 RETURNING *',
      [id, user.id]
    );
    return NextResponse.json({ ok: true, address: rows[0] });
  } catch (err) {
    return NextResponse.json({ error: formatFriendlyError(err, 'Gagal mengubah alamat utama.') }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Silakan login terlebih dahulu.' }, { status: 401 });
    await ensureSchemaAndSeed();
    const url = new URL(req.url);
    const id = url.searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID alamat tidak valid.' }, { status: 400 });
    const pool = getPool();
    await pool.query('DELETE FROM user_addresses WHERE id = $1 AND user_id = $2', [id, user.id]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: formatFriendlyError(err, 'Gagal menghapus alamat.') }, { status: 400 });
  }
}
