import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, Playfair_Display } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WhatsAppFloat from '@/components/WhatsAppFloat';
import MobileBottomNav from '@/components/MobileBottomNav';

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
  title: 'P&P Urban Co. — Linked In Style | Official Urban Outdoor Store',
  description: 'Official store P&P Urban Co. — Outerwear tahan cuaca, tas modular Cordura, apparel teknis, Lifetime Warranty, dan Corporate B2B.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'P&P Urban',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${jakarta.variable} ${playfair.variable}`}>
      <body className="antialiased min-h-screen flex flex-col pb-16 md:pb-0">
        <Navbar />
        <div className="flex-1">{children}</div>
        <Footer />
        <WhatsAppFloat />
        <MobileBottomNav />
      </body>
    </html>
  );
}
