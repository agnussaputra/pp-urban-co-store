import type { Metadata } from 'next';
import { INITIAL_CATALOG } from '@/lib/catalog';
import { hasDatabase, getPool } from '@/lib/db';

const fmt = (n: number) => 'Rp ' + Math.round(Number(n)).toLocaleString('id-ID');

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  let prod = INITIAL_CATALOG.find((p) => p.slug === slug);

  if (hasDatabase()) {
    try {
      const pool = getPool();
      const { rows } = await pool.query(
        'SELECT name, category, badge, price, description, image_url FROM products WHERE slug = $1 LIMIT 1',
        [slug]
      );
      if (rows.length) {
        prod = {
          id: slug,
          sku: '',
          slug,
          name: rows[0].name,
          category: rows[0].category,
          badge: rows[0].badge || 'S/S26',
          price: Number(rows[0].price),
          description: rows[0].description || '',
          specs_json: [],
          sizes_json: [],
          image_url: rows[0].image_url,
          stock: 10,
          is_active: true,
        };
      }
    } catch {
      // fallback to INITIAL_CATALOG
    }
  }

  if (!prod) {
    return {
      title: 'Produk — P&P Urban Co.',
      description: 'Koleksi Urban Outdoor Fashion dari P&P Urban Co. — Linked In Style.',
    };
  }

  const ogImg = prod.image_url.startsWith('data:')
    ? '/images/hero-trail.jpg'
    : prod.image_url;

  const title = `${prod.name} (${fmt(prod.price)}) | P&P Urban Co.`;
  const desc = `${prod.category} · ${prod.badge} — ${prod.description.slice(0, 140)} | Garansi Seumur Hidup & Gratis Ongkir Min. 400rb.`;

  return {
    title,
    description: desc,
    openGraph: {
      title,
      description: desc,
      url: `https://pp-urban-co-store.vercel.app/products/${slug}`,
      siteName: 'P&P Urban Co.',
      images: [{ url: ogImg, width: 900, height: 1200, alt: prod.name }],
      locale: 'id_ID',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: desc,
      images: [ogImg],
    },
  };
}

export default function ProductSlugLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
