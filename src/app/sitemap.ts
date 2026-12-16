import type { MetadataRoute } from 'next';
import { INITIAL_CATALOG } from '@/lib/catalog';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://pp-urban-co-store.vercel.app';
  const staticPages = [
    '',
    '/collections',
    '/outfit-builder',
    '/lookbook', '/gear-finder', '/style-scan',
    '/bio',
    '/lifetime-warranty',
    '/corporate',
    '/track',
    '/about',
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: path === '' ? 1 : path === '/collections' || path === '/outfit-builder' ? 0.9 : 0.8,
  }));

  const productPages = INITIAL_CATALOG.map((p) => ({
    url: `${base}/products/${p.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.75,
  }));

  return [...staticPages, ...productPages];
}
