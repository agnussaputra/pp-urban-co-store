import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, Playfair_Display } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import TrailAssistant from '@/components/TrailAssistant';
import MobileBottomNav from '@/components/MobileBottomNav';
import CartDrawer from '@/components/CartDrawer';
import LivePurchaseToast from '@/components/LivePurchaseToast';
import InstallAppBanner from '@/components/InstallAppBanner';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
});

export const viewport: Viewport = {
  themeColor: '#181818',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://pp-urban-co-store.vercel.app'),
  title: 'PNP Urban Co. — Linked In Style | Official Urban Outdoor Store',
  description: 'Official store PNP Urban Co. — Outerwear tahan cuaca 10K, tas modular Cordura 1000D, apparel teknis, Lifetime Warranty, dan Corporate B2B.',
  openGraph: {
    title: 'PNP Urban Co. — Linked In Style',
    description: 'Outerwear waterproof 10.000mm, tas modular Cordura, dan apparel urban outdoor dengan garansi reparasi seumur hidup.',
    url: 'https://pp-urban-co-store.vercel.app',
    siteName: 'PNP Urban Co.',
    images: [{ url: '/images/hero-trail.jpg', width: 1200, height: 675, alt: 'PNP Urban Co. S/S26 Urban Trail' }],
    locale: 'id_ID',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PNP Urban Co. — Linked In Style',
    description: 'Official Urban Outdoor Store dengan Lifetime Warranty & Corporate B2B.',
    images: ['/images/hero-trail.jpg'],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'PNP Urban',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${jakarta.variable} ${playfair.variable}`}>
      <body className="antialiased min-h-screen flex flex-col pb-16 md:pb-0">
        <Navbar />
        <InstallAppBanner />
        <div className="flex-1">{children}</div>
        <Footer />
        <CartDrawer />
        <LivePurchaseToast />
        <TrailAssistant />
        <MobileBottomNav />
      </body>
    </html>
  );
}
