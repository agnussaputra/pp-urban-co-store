import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'P&P Urban Co. — Official Store',
    short_name: 'P&P Urban',
    description: 'Official Urban Outdoor Store — Outerwear tahan cuaca, tas modular Cordura, Lifetime Warranty & Corporate B2B.',
    start_url: '/',
    display: 'standalone',
    background_color: '#FAF9F6',
    theme_color: '#181818',
    icons: [
      {
        src: '/apple-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
      {
        src: '/icon.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
