import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WhatsAppFloat from '@/components/WhatsAppFloat';

export const metadata: Metadata = {
  title: 'P&P Urban Co. — LINKED IN STYLE | Official Urban Outdoor Store',
  description: 'Official store P&P Urban Co. — Outerwear tahan cuaca, tas modular Cordura, apparel teknis, Lifetime Warranty, dan Corporate B2B.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="antialiased min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1">{children}</div>
        <Footer />
        <WhatsAppFloat />
      </body>
    </html>
  );
}
