'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, Heart, SlidersHorizontal, Scale, X, Check } from 'lucide-react';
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
  description?: string;
  specs_json?: string[];
  image_url: string;
  sizes_json: string[];
  stock: number;
}
const fmt = (n: number) => 'Rp ' + Math.round(Number(n)).toLocaleString('id-ID');

export default function CollectionsPage() {
  const [products, setProducts] = useState<Product[]>(INITIAL_CATALOG);
  const [cat, setCat] = useState('ALL');
  const [sizeFilter, setSizeFilter] = useState('ALL');
  const [maxPrice, setMaxPrice] = useState<number>(0);
  const [sort, setSort] = useState<'newest' | 'price_asc' | 'price_desc'>('newest');
  const [q, setQ] = useState('');
  const [toast, setToast] = useState('');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);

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
    .filter((p) => {
      const matchCat = cat === 'ALL' || p.category === cat;
      const matchSize =
        sizeFilter === 'ALL' ||
        (p.sizes_json || []).some((sz) => sz.toUpperCase() === sizeFilter.toUpperCase());
      const matchPrice = maxPrice === 0 || Number(p.price) <= maxPrice;
      const matchQ =
        !q.trim() ||
        p.name.toLowerCase().includes(q.toLowerCase()) ||
        p.category.toLowerCase().includes(q.toLowerCase()) ||
        p.sku.toLowerCase().includes(q.toLowerCase());
      return matchCat && matchSize && matchPrice && matchQ;
    })
    .sort((a, b) => {
      if (sort === 'price_asc') return Number(a.price) - Number(b.price);
      if (sort === 'price_desc') return Number(b.price) - Number(a.price);
      return 0;
    });

  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(''), 2400);
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        notify('Maksimal 3 produk untuk dibandingkan');
        return prev;
      }
      return [...prev, id];
    });
  };

  const comparedProducts = products.filter((p) => compareIds.includes(p.id));

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-neutral-500">
            P&amp;P URBAN CO. · {filtered.length} PRODUK
          </p>
          <h1 className="text-3xl font-black mt-1">Koleksi Urban Outdoor</h1>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari jaket, tas, cargo..."
              className="pl-9 pr-4 py-2 rounded-full border bg-white text-xs w-48 sm:w-52"
            />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border bg-white text-xs">
            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="bg-transparent text-xs font-bold outline-none cursor-pointer"
              aria-label="Filter Harga"
            >
              <option value={0}>Semua Harga</option>
              <option value={300000}>Di bawah Rp 300rb</option>
              <option value={500000}>Di bawah Rp 500rb</option>
              <option value={800000}>Di bawah Rp 800rb</option>
            </select>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border bg-white text-xs">
            <SlidersHorizontal className="w-3.5 h-3.5 text-neutral-500" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as 'newest' | 'price_asc' | 'price_desc')}
              className="bg-transparent text-xs font-bold outline-none cursor-pointer"
              aria-label="Urutkan"
            >
              <option value="newest">Terbaru</option>
              <option value="price_asc">Harga Terendah</option>
              <option value="price_desc">Harga Tertinggi</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category & Size Filter Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8 pb-4 border-b border-neutral-200/70">
        <div className="flex flex-wrap gap-2">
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

        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-bold uppercase text-neutral-400 mr-1">Ukuran:</span>
          {['ALL', 'S', 'M', 'L', 'XL'].map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setSizeFilter(sz)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition ${
                sizeFilter === sz ? 'bg-[#141414] text-[#F2C811] border-[#141414]' : 'bg-white text-neutral-600 hover:bg-neutral-50'
              }`}
            >
              {sz === 'ALL' ? 'Semua' : sz}
            </button>
          ))}
        </div>
      </div>

      {!filtered.length ? (
        <div className="rounded-3xl bg-white border p-14 text-center space-y-3">
          <p className="font-bold text-sm">Produk tidak ditemukan.</p>
          <p className="text-xs text-neutral-500">Coba ubah filter ukuran, harga, atau kata kunci pencarian.</p>
          <button
            type="button"
            onClick={() => { setCat('ALL'); setSizeFilter('ALL'); setMaxPrice(0); setQ(''); }}
            className="px-4 py-2 rounded-full bg-[#141414] text-[#F2C811] text-xs font-bold cursor-pointer"
          >
            Reset Semua Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((p) => {
            const isWished = wishItems.some((w) => w.productId === p.id);
            const isCompared = compareIds.includes(p.id);
            const discPct = p.compare_at_price && Number(p.compare_at_price) > Number(p.price)
              ? Math.round((1 - Number(p.price) / Number(p.compare_at_price)) * 100)
              : 0;
            const sizes = p.sizes_json?.length ? p.sizes_json : ['L'];
            const defaultSize = sizes[0];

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
                    <span className="absolute top-11 left-3 px-2 py-0.5 rounded-md bg-red-600 text-white text-[10px] font-extrabold">
                      -{discPct}%
                    </span>
                  )}

                  {/* Top-Right Actions: Wishlist & Compare */}
                  <div className="absolute top-3 right-3 flex flex-col gap-1.5">
                    <button
                      type="button"
                      aria-label="Simpan ke Favorit"
                      onClick={() => {
                        toggleWish({ productId: p.id, slug: p.slug, name: p.name, price: Number(p.price), imageUrl: p.image_url, category: p.category });
                        notify(isWished ? 'Dihapus dari Favorit' : 'Disimpan ke Favorit');
                      }}
                      className="w-8 h-8 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-xs cursor-pointer"
                    >
                      <Heart className={`w-4 h-4 ${isWished ? 'fill-red-500 text-red-500' : 'text-neutral-700'}`} />
                    </button>
                    <button
                      type="button"
                      aria-label="Bandingkan Produk"
                      title="Bandingkan Spesifikasi"
                      onClick={() => toggleCompare(p.id)}
                      className={`w-8 h-8 rounded-full flex items-center justify-center shadow-xs cursor-pointer transition ${
                        isCompared ? 'bg-[#181818] text-[#F2C811]' : 'bg-white/90 hover:bg-white text-neutral-700'
                      }`}
                    >
                      {isCompared ? <Check className="w-4 h-4" /> : <Scale className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  {/* Quick Add Size Hover Overlay */}
                  <div className="absolute inset-x-2.5 bottom-2.5 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-200 bg-white/95 backdrop-blur-md rounded-2xl p-2 shadow-lg border border-neutral-200/80">
                    <p className="text-[9px] font-extrabold uppercase tracking-wider text-neutral-500 text-center mb-1.5">
                      Quick Add Ukuran
                    </p>
                    <div className="flex flex-wrap justify-center gap-1">
                      {sizes.slice(0, 5).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => {
                            addItem({ productId: p.id, sku: p.sku, name: p.name, slug: p.slug, size: sz, price: Number(p.price), imageUrl: p.image_url, qty: 1 }, true);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-neutral-100 hover:bg-[#181818] hover:text-[#F2C811] text-[10px] font-extrabold transition cursor-pointer"
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>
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
                      addItem({ productId: p.id, sku: p.sku, name: p.name, slug: p.slug, size: defaultSize, price: Number(p.price), imageUrl: p.image_url, qty: 1 }, true);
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

      {/* Floating Compare Gear Bar */}
      {compareIds.length > 0 && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-40 bg-[#181818] text-white px-4 py-3 rounded-full shadow-2xl border border-neutral-700 flex items-center gap-3">
          <Scale className="w-4 h-4 text-[#F2C811]" />
          <span className="text-xs font-bold">{compareIds.length}/3 Produk Dipilih</span>
          <button
            type="button"
            disabled={compareIds.length < 2}
            onClick={() => setShowCompare(true)}
            className="px-3.5 py-1.5 rounded-full bg-[#F2C811] text-black text-xs font-extrabold disabled:opacity-40 cursor-pointer"
          >
            Bandingkan
          </button>
          <button
            type="button"
            onClick={() => setCompareIds([])}
            aria-label="Bersihkan perbandingan"
            className="p-1 text-neutral-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Compare Gear Modal */}
      {showCompare && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[85vh] overflow-hidden shadow-2xl flex flex-col">
            <div className="px-6 py-4 bg-[#181818] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-[#F2C811]" />
                <h2 className="font-bold text-sm uppercase tracking-wider">Compare Gear — Perbandingan Spesifikasi</h2>
              </div>
              <button type="button" onClick={() => setShowCompare(false)} className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-auto p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {comparedProducts.map((p) => (
                  <div key={p.id} className="rounded-2xl border border-neutral-200 p-4 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <img src={p.image_url} alt={p.name} className="w-full aspect-[4/3] object-cover rounded-xl bg-neutral-100" />
                      <div>
                        <span className="text-[10px] font-extrabold uppercase text-[#92400E] bg-[#FEF9DB] px-2 py-0.5 rounded-full">{p.category} · {p.badge}</span>
                        <h3 className="font-black text-sm mt-1.5">{p.name}</h3>
                        <p className="text-base font-black text-[#181818] mt-1">{fmt(p.price)}</p>
                      </div>
                      <div className="text-xs space-y-1.5 border-t pt-3">
                        <p><span className="text-neutral-400 font-semibold">SKU:</span> <span className="font-mono">{p.sku}</span></p>
                        <p><span className="text-neutral-400 font-semibold">Stok:</span> <strong>{p.stock} unit</strong></p>
                        <p><span className="text-neutral-400 font-semibold">Ukuran:</span> {(p.sizes_json || []).join(', ')}</p>
                        <p><span className="text-neutral-400 font-semibold">Garansi:</span> <span className="text-emerald-700 font-bold">Lifetime Warranty</span></p>
                        {p.specs_json && p.specs_json.length > 0 && (
                          <div className="pt-1 flex flex-wrap gap-1">
                            {p.specs_json.map((sp) => (
                              <span key={sp} className="px-2 py-0.5 rounded bg-neutral-100 text-[10px] font-semibold">{sp}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const sz = p.sizes_json?.[0] || 'L';
                        addItem({ productId: p.id, sku: p.sku, name: p.name, slug: p.slug, size: sz, price: Number(p.price), imageUrl: p.image_url, qty: 1 }, true);
                        setShowCompare(false);
                      }}
                      className="w-full py-2.5 rounded-xl bg-[#181818] text-[#F2C811] text-xs font-extrabold uppercase cursor-pointer"
                    >
                      + Tambah ke Cart
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="fixed bottom-5 right-5 z-50 bg-[#141414] text-[#F2C811] px-4 py-3 rounded-2xl text-xs font-bold shadow-xl">{toast}</div>}
    </main>
  );
}
