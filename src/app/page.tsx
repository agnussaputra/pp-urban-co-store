import React from 'react';
import HomeClient from '@/components/HomeClient';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { INITIAL_CATALOG, CatalogProduct } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let initialProducts: CatalogProduct[] = INITIAL_CATALOG;
  let initialHero: string[] = ['', '', ''];

  if (hasDatabase()) {
    try {
      await ensureSchemaAndSeed();
      const pool = getPool();
      const [prodRes, setRes] = await Promise.all([
        pool.query('SELECT * FROM products WHERE is_active = TRUE ORDER BY created_at DESC'),
        pool.query("SELECT key, value FROM store_settings WHERE key IN ('hero_slide_1', 'hero_slide_2', 'hero_slide_3')"),
      ]);
      if (prodRes.rows.length > 0) {
        initialProducts = prodRes.rows as CatalogProduct[];
      }
      const map: Record<string, string> = {};
      for (const r of setRes.rows) map[r.key] = r.value || '';
      initialHero = [map.hero_slide_1 || '', map.hero_slide_2 || '', map.hero_slide_3 || ''];
    } catch {
      // Fallback safely to INITIAL_CATALOG & default slides
    }
  }

  return <HomeClient initialProducts={initialProducts} initialHero={initialHero} />;
}
