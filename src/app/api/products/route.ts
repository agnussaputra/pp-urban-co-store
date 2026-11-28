import { NextResponse } from 'next/server';
import { z } from 'zod';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

const FALLBACK_PRODUCTS = [
  { id: 'f1', sku: 'PP-PKA-OLV', name: 'Komeru Taslan Parka Olive', slug: 'komeru-taslan-parka-olive', category: 'Outerwear', badge: 'BEST SELLER', price: 385000, compare_at_price: 450000, description: 'Jaket parka teknis berbahan Taslan Crinkle 2.5-layer dengan resleting waterproof, 4 saku utilitas depan, dan hood adjustable.', specs_json: ['Waterproof 10.000mm', 'Windproof', 'Lifetime Warranty'], sizes_json: ['S', 'M', 'L', 'XL'], image_url: '/images/prod-parka.jpg', stock: 35, is_active: true },
  { id: 'f2', sku: 'PP-WND-BLK', name: 'Yukon Heavy Rain Windbreaker', slug: 'yukon-heavy-rain-windbreaker', category: 'Outerwear', badge: 'NEW S/S26', price: 450000, compare_at_price: 520000, description: 'Windbreaker two-tone matte black & warm sand berkonstruksi seam-sealed ringan, breathable, dan mudah dilipat.', specs_json: ['Seam-Sealed', 'Breathable Mesh', 'Lifetime Warranty'], sizes_json: ['S', 'M', 'L', 'XL'], image_url: '/images/prod-windbreaker.jpg', stock: 28, is_active: true },
  { id: 'f3', sku: 'PP-BAG-BLK', name: 'Denali Roll-Top Rucksack 28L', slug: 'denali-roll-top-rucksack-28l', category: 'Bags', badge: 'LIMITED', price: 495000, compare_at_price: 560000, description: 'Tas ransel modular 28 liter berbahan Cordura 1000D anti-abrasi, kompartemen laptop 16 inci, dan buckle cepat.', specs_json: ['Cordura 1000D', 'Laptop 16"', 'Lifetime Warranty'], sizes_json: ['28L'], image_url: '/images/prod-rucksack.jpg', stock: 20, is_active: true },
  { id: 'f4', sku: 'PP-VST-SND', name: 'Altura Technical Utility Vest', slug: 'altura-technical-utility-vest', category: 'Outerwear', badge: 'URBAN TRAIL', price: 350000, compare_at_price: 410000, description: 'Rompi utilitas multifungsi berbahan ripstop nylon & breathable mesh dengan 6 saku beritsleting.', specs_json: ['Ripstop Nylon', '6 Utility Pockets', 'Lifetime Warranty'], sizes_json: ['M', 'L', 'XL'], image_url: '/images/prod-vest.jpg', stock: 30, is_active: true },
];

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const includeAll = url.searchParams.get('all') === '1';
    if (!hasDatabase()) {
      return NextResponse.json({ products: FALLBACK_PRODUCTS, dbConnected: false });
    }
    await ensureSchemaAndSeed();
    const pool = getPool();
    const sql = includeAll
      ? 'SELECT * FROM products ORDER BY created_at DESC'
      : 'SELECT * FROM products WHERE is_active = TRUE ORDER BY created_at DESC';
    const { rows } = await pool.query(sql);
    return NextResponse.json({ products: rows, dbConnected: true });
  } catch (err) {
    return NextResponse.json({ products: FALLBACK_PRODUCTS, error: err instanceof Error ? err.message : 'DB error' });
  }
}

const CreateProductSchema = z.object({
  sku: z.string().min(3),
  name: z.string().min(3),
  category: z.string().min(2),
  badge: z.string().optional().default('NEW DROP'),
  price: z.number().positive(),
  compareAtPrice: z.number().optional(),
  description: z.string().min(5),
  specs: z.array(z.string()).default(['Waterproof', 'Lifetime Warranty']),
  sizes: z.array(z.string()).default(['S', 'M', 'L', 'XL']),
  imageUrl: z.string().min(5),
  stock: z.number().int().min(0).default(20),
});

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'OWNER') {
      return NextResponse.json({ error: 'Khusus akun OWNER yang dapat menambah produk.' }, { status: 403 });
    }
    if (!hasDatabase()) {
      return NextResponse.json({ error: 'Pasang DATABASE_URL Supabase di Vercel untuk menyimpan produk permanen.' }, { status: 503 });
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
    return NextResponse.json({ ok: true, product: rows[0] }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Gagal menambah produk' }, { status: 400 });
  }
}
