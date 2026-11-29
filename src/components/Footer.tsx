import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-[#181818] text-neutral-400 mt-24 border-t border-neutral-800 print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-12 gap-10 text-xs">
        <div className="md:col-span-5 space-y-4">
          <Link href="/" className="inline-flex items-center gap-3">
            <img src="/images/logo-icon-transparent.png" alt="P&P" className="h-8 w-auto object-contain" />
            <div>
              <p className="font-serif text-xl font-semibold text-white tracking-tight leading-none">P&amp;P Urban Co.</p>
              <p className="text-[9px] uppercase tracking-[0.25em] text-[#F2C811] mt-1">Linked In Style</p>
            </div>
          </Link>
          <p className="leading-relaxed max-w-md text-neutral-400">
            Brand fashion urban outdoor yang memadukan ketangguhan material teknis alam bebas dengan siluet modern harian, dilengkapi Lifetime Warranty resmi &amp; layanan Corporate B2B.
          </p>
          <div className="pt-1 flex flex-wrap gap-1.5">
            {['QRIS', 'BCA', 'Mandiri', 'BRI', 'JNE', 'SiCepat'].map((b) => (
              <span key={b} className="px-2.5 py-1 rounded-md border border-neutral-800 text-neutral-300 font-medium text-[10px]">
                {b}
              </span>
            ))}
          </div>
        </div>

        <div className="md:col-span-2">
          <p className="text-white font-semibold uppercase tracking-[0.16em] text-[11px] mb-4">Belanja</p>
          <ul className="space-y-2.5">
            <li><Link href="/collections" className="hover:text-white transition">Semua Katalog</Link></li>
            <li><Link href="/collections?cat=Outerwear" className="hover:text-white transition">Outerwear</Link></li>
            <li><Link href="/collections?cat=Bags" className="hover:text-white transition">Bags &amp; Rucksack</Link></li>
            <li><Link href="/collections?cat=Apparel" className="hover:text-white transition">Apparel</Link></li>
            <li><Link href="/collections?cat=Accessories" className="hover:text-white transition">Accessories</Link></li>
            <li><Link href="/lookbook" className="hover:text-white transition">Lookbook S/S26</Link></li>
            <li><Link href="/outfit-builder" className="hover:text-[#F2C811] transition font-semibold">Smart Outfit Builder</Link></li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <p className="text-white font-semibold uppercase tracking-[0.16em] text-[11px] mb-4">Layanan</p>
          <ul className="space-y-2.5">
            <li><Link href="/about" className="hover:text-white transition">Tentang &amp; Size Chart</Link></li>
            <li><Link href="/lifetime-warranty" className="hover:text-white transition">Lifetime Warranty</Link></li>
            <li><Link href="/corporate" className="hover:text-white transition">Corporate / B2B</Link></li>
            <li><Link href="/track" className="hover:text-white transition">Lacak Pesanan</Link></li>
            <li><Link href="/owner" className="hover:text-white transition">Owner Panel</Link></li>
          </ul>
        </div>

        <div className="md:col-span-3 space-y-2">
          <p className="text-white font-semibold uppercase tracking-[0.16em] text-[11px] mb-4">Flagship &amp; Workshop</p>
          <p>Bandung HQ: Jl. Ir. H. Juanda No. 128</p>
          <p>Tangsel Hub: Jl. Raya Puspiptek No. 45</p>
          <p>Jam Operasional: 10.00 – 21.00 WIB</p>
          <p className="pt-4 text-neutral-500 text-[11px]">© 2026 P&amp;P Urban Co. · Agnus Saputra (241011700096)</p>
        </div>
      </div>
    </footer>
  );
}
