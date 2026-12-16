import { NextResponse } from 'next/server';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';

const BLOCKED_WORDS = ['nigga', 'nigger', 'kontol', 'memek', 'anjing', 'bangsat', 'asd', 'test', 'qwerty'];

function sanitizeFirstName(raw: string): string {
  const clean = (raw || '').trim().split(/\s+/)[0] || '';
  const lower = clean.toLowerCase();
  if (!clean || clean.length < 3 || BLOCKED_WORDS.some((w) => lower.includes(w))) {
    return 'Pelanggan Terverifikasi';
  }
  return clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase();
}

export async function GET() {
  try {
    if (!hasDatabase()) return NextResponse.json({ activities: [] });
    await ensureSchemaAndSeed();
    const pool = getPool();
    const { rows } = await pool.query(
      `SELECT o.customer_name, o.items_json, o.created_at
       FROM orders o
       WHERE o.order_status != 'cancelled'
       ORDER BY o.created_at DESC
       LIMIT 10`
    );

    const { rows: prods } = await pool.query('SELECT sku, slug, name, image_url FROM products WHERE is_active = TRUE');
    const bySku = new Map<string, { slug: string; name: string; image_url: string }>();
    const byName = new Map<string, { slug: string; name: string; image_url: string }>();
    for (const p of prods) {
      bySku.set(String(p.sku || '').toUpperCase(), p);
      byName.set(String(p.name || '').toLowerCase(), p);
    }

    const activities: Array<{
      buyer: string;
      productName: string;
      slug: string;
      imageUrl: string;
      createdAt: string;
    }> = [];

    for (const r of rows) {
      const items = Array.isArray(r.items_json) ? r.items_json : [];
      if (!items.length) continue;
      const first = items[0];
      const matched =
        (first.sku && bySku.get(String(first.sku).toUpperCase())) ||
        (first.name && byName.get(String(first.name).toLowerCase()));
      if (!matched) continue;
      activities.push({
        buyer: sanitizeFirstName(r.customer_name),
        productName: matched.name,
        slug: matched.slug,
        imageUrl: matched.image_url,
        createdAt: r.created_at,
      });
      if (activities.length >= 6) break;
    }

    return NextResponse.json({ activities }, { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120' } });
  } catch {
    return NextResponse.json({ activities: [] });
  }
}
