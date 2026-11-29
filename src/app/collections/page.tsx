'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, Heart, SlidersHorizontal } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { INITIAL_CATALOG } from '@/lib/catalog';

interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  category: string;
  badge: string;
  price: number;
  compare_at_price?: number;
  image_url: string;
  sizes_json: string[];
  stock: number;
}
const fmt = (n: number) => 'Rp ' + Math.round(Number(n)).toLocaleString('id-ID');

export default function CollectionsPage() {
  const [products, setProducts] = useState<Product[]>(INITIAL_CATALOG);
  const [cat, setCat] = useState('ALL');
  const [sort, setSort] = useState<'newest' | 'price_asc' | 'price_desc'>('newest');
  const [q, setQ] = useState('');
  const [toast, setToast] = useState('');
  const addItem = useCartStore((s) => s.addItem);
  const { items: wishItems, toggle: toggleWish } = useWishlistStore();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const c = params.get('cat');
    if (c && ['Outerwear', 'Bags', 'Apparel', 'Accessories'].includes(c)) {
      setCat(c);
    }
    fetch('/api/products')
      .then((r) => r.json())
      .then((d) => { if (Array.isArray(d.products) && d.products.length) setProducts(d.products); })
      .catch(() => {});
  }, []);

  const filtered = products
    .filter(
      (p) =>
        (cat === 'ALL' || p.category === cat) &&
        (!q.trim() ||
          p.name.toLowerCase().includes(q.toLowerCase()) ||
          p.category.toLowerCase().includes(q.toLowerCase()) ||
          p.sku.toLowerCase().includes(q.toLowerCase()))
    )
    .sort((a, b) => {
      if (sort === 'price_asc') return Number(a.price) - Number(b.price);
      if (sort === 'price_desc') return Number(b.price) - Number(a.price);
      return 0;
    });

  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(''), 2400);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-neutral-500">P&amp;P URBAN CO. · {filtered.length} PRODUK</p>
          <h1 className="text-3xl font-black mt-1">Koleksi Urban Outdoor</h1>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari jaket, tas, cargo..." className="pl-9 pr-4 py-2 rounded-full border bg-white text-xs w-52" />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border bg-white text-xs">
            <SlidersHorizontal className="w-3.5 h-3.5 text-neutral-500" />
            <select value={sort} onChange={(e) => setSort(e.target.value as 'newest' | 'price_asc' | 'price_desc')} className="bg-transparent text-xs font-bold outline-none cursor-pointer">
              <option value="newest">Terbaru</option>
              <option value="price_asc">Harga Terendah</option>
              <option value="price_desc">Harga Tertinggi</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {['ALL', 'Outerwear', 'Bags', 'Apparel', 'Accessories'].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`px-4 py-2 rounded-full text-xs font-extrabold cursor-pointer transition ${
              cat === c ? 'bg-[#141414] text-[#F2C811]' : 'bg-white border hover:bg-neutral-50'
            }`}
          >
            {c === 'ALL' ? 'Semua Koleksi' : c}
          </button>
        ))}
      </div>

      {!filtered.length ? (
        <div className="rounded-3xl bg-white border p-14 text-center space-y-2">
          <p className="font-bold text-sm">Produk tidak ditemukan.</p>
          <p className="text-xs text-neutral-500">Coba ubah kata kunci pencarian atau pilih kategori lain.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((p) => {
            const isWished = wishItems.some((w) => w.productId === p.id);
            const discPct = p.compare_at_price && Number(p.compare_at_price) > Number(p.price)
              ? Math.round((1 - Number(p.price) / Number(p.compare_at_price)) * 100)
              : 0;
            const defaultSize = p.sizes_json?.[0] || 'L';

            return (
              <article key={p.id} className="group rounded-3xl bg-white border border-neutral-200 overflow-hidden shadow-xs hover:shadow-xl transition flex flex-col">
                <div className="relative aspect-[3/4] bg-neutral-100 overflow-hidden">
                  <Link href={`/products/${p.slug}`} className="block w-full h-full">
                    <img src={p.image_url} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                  </Link>
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#141414]/90 text-[#F2C811] text-[10px] font-extrabold">
                    {p.badge}
                  </span>
                  {discPct > 0 && (
                    <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded-md bg-red-600 text-white text-[10px] font-extrabold">
                      -{discPct}%
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label="Simpan ke Favorit"
                    onClick={() => {
                      toggleWish({ productId: p.id, slug: p.slug, name: p.name, price: Number(p.price), imageUrl: p.image_url, category: p.category });
                      notify(isWished ? 'Dihapus dari Favorit' : 'Disimpan ke Favorit');
                    }}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-xs cursor-pointer"
                  >
                    <Heart className={`w-4 h-4 ${isWished ? 'fill-red-500 text-red-500' : 'text-neutral-700'}`} />
                  </button>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[11px] font-bold uppercase text-neutral-400">
                      {p.category} · Stok {p.stock}
                    </p>
                    <Link href={`/products/${p.slug}`} className="font-bold text-base mt-0.5 block hover:underline">
                      {p.name}
                    </Link>
                    <div className="flex items-baseline gap-2 mt-2">
                      <span className="font-extrabold text-base">{fmt(p.price)}</span>
                      {p.compare_at_price && Number(p.compare_at_price) > Number(p.price) && (
                        <span className="text-xs text-neutral-400 line-through">{fmt(p.compare_at_price)}</span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      addItem({ productId: p.id, sku: p.sku, name: p.name, slug: p.slug, size: defaultSize, price: Number(p.price), imageUrl: p.image_url, qty: 1 });
                      notify(`${p.name} (${defaultSize}) masuk keranjang`);
                    }}
                    className="mt-4 w-full py-2.5 rounded-xl bg-[#141414] hover:bg-neutral-800 text-[#F2C811] text-xs font-extrabold uppercase tracking-wider cursor-pointer"
                  >
                    + Tambah ke Cart
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {toast && <div className="fixed bottom-5 right-5 z-50 bg-[#141414] text-[#F2C811] px-4 py-3 rounded-2xl text-xs font-bold shadow-xl">{toast}</div>}
    </main>
  );
}
