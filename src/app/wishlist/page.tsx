'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { Trash2, ShoppingBag } from 'lucide-react';
import { useWishlistStore } from '@/store/wishlistStore';
import { useCartStore } from '@/store/cartStore';

const fmt = (n: number) => 'Rp ' + Math.round(Number(n)).toLocaleString('id-ID');

export default function WishlistPage() {
  const { items, toggle } = useWishlistStore();
  const addItem = useCartStore((s) => s.addItem);
  const [toast, setToast] = useState('');

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <p className="text-xs font-extrabold uppercase tracking-widest text-neutral-500">SIMPANAN BELANJAMU</p>
        <h1 className="text-3xl font-black mt-1">Produk Favorit ({items.length})</h1>
      </div>

      {!items.length ? (
        <div className="rounded-3xl bg-white border p-14 text-center space-y-3">
          <p className="font-bold text-sm">Belum ada produk favorit.</p>
          <p className="text-xs text-neutral-500">Klik ikon hati pada produk yang kamu suka untuk menyimpannya di sini.</p>
          <Link href="/collections" className="inline-block px-6 py-3 rounded-full bg-[#141414] text-[#F2C811] text-xs font-extrabold uppercase">
            Jelajahi Katalog →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((w) => (
            <article key={w.productId} className="rounded-3xl bg-white border overflow-hidden flex flex-col">
              <Link href={`/products/${w.slug}`} className="aspect-[3/4] bg-neutral-100 block overflow-hidden">
                <img src={w.imageUrl} alt={w.name} className="w-full h-full object-cover hover:scale-105 transition duration-500" />
              </Link>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase text-neutral-400">{w.category}</p>
                  <Link href={`/products/${w.slug}`} className="font-bold text-sm mt-0.5 block hover:underline">{w.name}</Link>
                  <p className="font-extrabold text-sm mt-1">{fmt(w.price)}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      addItem({ productId: w.productId, sku: w.productId.slice(0, 8), name: w.name, slug: w.slug, size: 'L', price: w.price, imageUrl: w.imageUrl, qty: 1 });
                      setToast(`${w.name} masuk keranjang`);
                      setTimeout(() => setToast(''), 2200);
                    }}
                    className="flex-1 py-2 rounded-xl bg-[#141414] text-[#F2C811] text-xs font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" /> + Cart
                  </button>
                  <button
                    type="button"
                    aria-label="Hapus dari favorit"
                    onClick={() => toggle(w)}
                    className="p-2 rounded-xl border text-neutral-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {toast && <div className="fixed bottom-5 right-5 z-50 bg-[#141414] text-[#F2C811] px-4 py-3 rounded-2xl text-xs font-bold shadow-xl">{toast}</div>}
    </main>
  );
}
