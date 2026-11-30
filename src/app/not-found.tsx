import React from 'react';
import Link from 'next/link';
import { Compass, ArrowLeft, ShoppingBag } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-6 bg-white rounded-3xl border border-neutral-200 p-8 sm:p-10 shadow-xs">
        <div className="w-16 h-16 rounded-2xl bg-[#181818] text-[#F2C811] flex items-center justify-center mx-auto shadow-lg">
          <Compass className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-neutral-400">ERROR 404</p>
          <h1 className="font-serif text-3xl font-semibold text-[#181818]">Halaman Tidak Ditemukan</h1>
          <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed">
            Jalur yang kamu tuju mungkin sudah dipindahkan atau alamat URL kurang tepat. Yuk kembali menjelajahi koleksi P&amp;P Urban Co.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#181818] hover:bg-neutral-800 text-[#F2C811] text-xs font-extrabold uppercase tracking-wider transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda
          </Link>
          <Link
            href="/collections"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full border border-neutral-300 hover:bg-neutral-50 text-[#181818] text-xs font-extrabold uppercase tracking-wider transition"
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Lihat Katalog
          </Link>
        </div>
      </div>
    </main>
  );
}
