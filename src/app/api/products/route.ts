import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { formatFriendlyError } from '@/lib/formatError';
import { INITIAL_CATALOG } from '@/lib/catalog';

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const includeAll = url.searchParams.get('all') === '1';
    if (!hasDatabase()) {
      return NextResponse.json({ products: INITIAL_CATALOG, dbConnected: false });
    }
    await ensureSchemaAndSeed();
    const pool = getPool();
    const sql = includeAll
      ? 'SELECT * FROM products ORDER BY created_at DESC'
      : 'SELECT * FROM products WHERE is_active = TRUE ORDER BY created_at DESC';
    const { rows } = await pool.query(sql);
    const res = NextResponse.json({ products: rows, dbConnected: true });
    if (!includeAll) {
      res.headers.set('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=60');
    }
    return res;
  } catch (err) {
    return NextResponse.json({ products: INITIAL_CATALOG, error: formatFriendlyError(err, 'Gagal memuat produk.') });
  }
}

const CreateProductSchema = z.object({
  sku: z.string().trim().min(3, 'Kode SKU terlalu pendek (minimal 3 karakter).'),
  name: z.string().trim().min(3, 'Nama produk terlalu pendek (minimal 3 huruf).'),
  category: z.string().trim().min(2, 'Pilih kategori produk terlebih dahulu.'),
  badge: z.string().optional().default('NEW DROP'),
  price: z.number().positive('Harga produk harus lebih dari Rp 0.'),
  compareAtPrice: z.number().optional(),
  description: z.string().trim().min(5, 'Deskripsi produk terlalu pendek (minimal 5 karakter).'),
  specs: z.array(z.string()).default(['Waterproof', 'Lifetime Warranty']),
  sizes: z.array(z.string()).default(['S', 'M', 'L', 'XL']),
  imageUrl: z.string().min(5, 'Foto produk belum dipilih.'),
  stock: z.number().int().min(0, 'Stok tidak boleh kurang dari 0.').default(20),
});

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'OWNER') {
      return NextResponse.json({ error: 'Hanya akun Owner yang dapat menambah produk.' }, { status: 403 });
    }
    if (!hasDatabase()) {
      return NextResponse.json({ error: 'Database belum terhubung.' }, { status: 503 });
    }
    await ensureSchemaAndSeed();
    const body = CreateProductSchema.parse(await req.json());
    const slug =
      body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') +
      '-' +
      Math.floor(100 + Math.random() * 899);
    const pool = getPool();
    const { rows } = await pool.query(
      `INSERT INTO products (sku, name, slug, category, badge, price, compare_at_price, description, specs_json, sizes_json, image_url, stock)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10::jsonb,$11,$12) RETURNING *`,
      [
        body.sku.toUpperCase(),
        body.name,
        slug,
        body.category,
        body.badge,
        body.price,
        body.compareAtPrice || Math.round(body.price * 1.15),
        body.description,
        JSON.stringify(body.specs),
        JSON.stringify(body.sizes),
        body.imageUrl,
        body.stock,
      ]
    );
    revalidatePath('/');
    return NextResponse.json({ ok: true, product: rows[0] }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: formatFriendlyError(err, 'Gagal menambah produk. Periksa kembali isian form.') }, { status: 400 });
  }
}
