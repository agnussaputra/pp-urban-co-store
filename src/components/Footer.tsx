import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-[#141414] text-neutral-400 mt-20 border-t border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8 text-xs">
        <div className="md:col-span-2">
          <div className="inline-block bg-white px-3 py-1.5 rounded-lg mb-3">
            <img src="/images/logo-pp-urban-co.jpg" alt="P&P Urban Co." className="h-8 w-auto object-contain" />
          </div>
          <p className="leading-relaxed max-w-md">
            P&amp;P Urban Co. — LINKED IN STYLE. Brand fashion urban outdoor yang memadukan fungsionalitas alam bebas dan gaya hidup kota, dilengkapi Lifetime Warranty resmi &amp; layanan Corporate B2B.
          </p>
        </div>
        <div>
          <p className="text-white font-bold uppercase tracking-wider mb-3">Layanan</p>
          <ul className="space-y-2">
            <li><Link href="/collections" className="hover:text-[#F2C811]">Katalog Produk</Link></li>
            <li><Link href="/lifetime-warranty" className="hover:text-[#F2C811]">Lifetime Warranty</Link></li>
            <li><Link href="/corporate" className="hover:text-[#F2C811]">Corporate / B2B Order</Link></li>
            <li><Link href="/track" className="hover:text-[#F2C811]">Lacak Pesanan</Link></li>
            <li><Link href="/owner" className="hover:text-[#F2C811]">Login Owner</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-white font-bold uppercase tracking-wider mb-3">Flagship &amp; Workshop</p>
          <p>Bandung HQ: Jl. Ir. H. Juanda No. 128</p>
          <p className="mt-1">Tangsel Hub: Jl. Raya Puspiptek No. 45</p>
          <p className="mt-3 text-[#F2C811] font-semibold">Agnus Saputra (241011700096) · UNPAM 2026</p>
        </div>
      </div>
    </footer>
  );
}
