import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-[#141414] text-neutral-400 mt-20 border-t border-neutral-800 print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-8 text-xs">
        <div className="md:col-span-5 space-y-3">
          <div className="inline-block bg-white px-3 py-1.5 rounded-lg">
            <img src="/images/logo-pp-urban-co.jpg" alt="P&P Urban Co." className="h-8 w-auto object-contain" />
          </div>
          <p className="leading-relaxed max-w-md">
            P&amp;P Urban Co. — LINKED IN STYLE. Brand fashion urban outdoor yang memadukan fungsionalitas alam bebas dan gaya hidup kota, dilengkapi Lifetime Warranty resmi &amp; layanan Corporate B2B.
          </p>
          <div className="pt-2 flex flex-wrap gap-1.5">
            {['QRIS', 'BCA', 'Mandiri', 'BRI', 'JNE', 'SiCepat'].map((b) => (
              <span key={b} className="px-2.5 py-1 rounded bg-white/10 text-neutral-200 font-bold text-[10px]">
                {b}
              </span>
            ))}
          </div>
        </div>

        <div className="md:col-span-2">
          <p className="text-white font-bold uppercase tracking-wider mb-3">Belanja</p>
          <ul className="space-y-2">
            <li><Link href="/collections" className="hover:text-[#F2C811]">Semua Katalog</Link></li>
            <li><Link href="/collections?cat=Outerwear" className="hover:text-[#F2C811]">Outerwear</Link></li>
            <li><Link href="/collections?cat=Bags" className="hover:text-[#F2C811]">Bags &amp; Rucksack</Link></li>
            <li><Link href="/collections?cat=Apparel" className="hover:text-[#F2C811]">Apparel</Link></li>
            <li><Link href="/collections?cat=Accessories" className="hover:text-[#F2C811]">Accessories</Link></li>
            <li><Link href="/lookbook" className="hover:text-[#F2C811]">Lookbook S/S26</Link></li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <p className="text-white font-bold uppercase tracking-wider mb-3">Layanan</p>
          <ul className="space-y-2">
            <li><Link href="/about" className="hover:text-[#F2C811]">Tentang &amp; Size Chart</Link></li>
            <li><Link href="/lifetime-warranty" className="hover:text-[#F2C811]">Lifetime Warranty</Link></li>
            <li><Link href="/corporate" className="hover:text-[#F2C811]">Corporate / B2B Order</Link></li>
            <li><Link href="/track" className="hover:text-[#F2C811]">Lacak Pesanan</Link></li>
            <li><Link href="/owner" className="hover:text-[#F2C811]">Owner Panel</Link></li>
          </ul>
        </div>

        <div className="md:col-span-3">
          <p className="text-white font-bold uppercase tracking-wider mb-3">Flagship &amp; Workshop</p>
          <p>Bandung HQ: Jl. Ir. H. Juanda No. 128</p>
          <p className="mt-1">Tangsel Hub: Jl. Raya Puspiptek No. 45</p>
          <p className="mt-1">Jam Operasional: 10.00 – 21.00 WIB</p>
          <p className="mt-4 text-[#F2C811] font-semibold">P&amp;P Urban Co. · Agnus Saputra (241011700096)</p>
        </div>
      </div>
    </footer>
  );
}
