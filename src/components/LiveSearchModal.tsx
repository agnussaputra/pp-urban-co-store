'use client';
import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { Search, X, ArrowRight, ShoppingBag } from 'lucide-react';
import { INITIAL_CATALOG } from '@/lib/catalog';
import { useCartStore } from '@/store/cartStore';

interface SearchProduct {
  id: string;
  sku: string;
  name: string;
  slug: string;
  category: string;
  badge: string;
  price: number;
  image_url: string;
  sizes_json: string[];
}

const fmt = (n: number) => 'Rp ' + Math.round(Number(n)).toLocaleString('id-ID');

export default function LiveSearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState<SearchProduct[]>(INITIAL_CATALOG);
  const inputRef = useRef<HTMLInputElement>(null);
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => inputRef.current?.focus(), 60);
    fetch('/api/products')
      .then((r) => r.json())
      .then((d) => { if (Array.isArray(d.products) && d.products.length) setProducts(d.products); })
      .catch(() => {});
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const matches = q
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          (p.badge || '').toLowerCase().includes(q)
      )
    : products.slice(0, 6);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-14 sm:pt-20 px-4 print:hidden" role="dialog" aria-modal="true" aria-label="Pencarian Produk">
      <div onClick={onClose} className="fixed inset-0 bg-black/55 backdrop-blur-[2px]" />
      <div className="relative z-10 w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-neutral-200 overflow-hidden">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-neutral-200">
          <Search className="w-5 h-5 text-neutral-400 shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari jaket parka, anorak, rucksack, flannel, atau SKU..."
            className="flex-1 text-sm font-medium outline-none bg-transparent text-[#181818] placeholder:text-neutral-400"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} className="text-xs text-neutral-400 hover:text-black px-2 cursor-pointer">
              Hapus
            </button>
          )}
          <button type="button" onClick={onClose} aria-label="Tutup Pencarian" className="p-1.5 rounded-full hover:bg-neutral-100 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4 space-y-2">
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-neutral-400 px-2 pb-1">
            {q ? `Hasil Pencarian (${matches.length})` : 'Rekomendasi Populer'}
          </p>
          {matches.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <p className="text-sm font-bold text-neutral-700">Produk &ldquo;{query}&rdquo; tidak ditemukan</p>
              <p className="text-xs text-neutral-500">Coba kata kunci seperti Parka, Anorak, Rucksack, atau Cargo.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {matches.slice(0, 8).map((p) => {
                const sz = p.sizes_json?.[0] || 'L';
                return (
                  <div key={p.id} className="flex items-center gap-3 p-2.5 rounded-2xl border border-neutral-100 hover:border-neutral-300 hover:bg-neutral-50 transition">
                    <Link href={`/products/${p.slug}`} onClick={onClose} className="w-14 h-16 rounded-xl overflow-hidden bg-neutral-100 shrink-0">
                      <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold uppercase text-neutral-400">{p.category}</p>
                      <Link href={`/products/${p.slug}`} onClick={onClose} className="text-xs font-bold text-[#181818] line-clamp-1 hover:underline">
                        {p.name}
                      </Link>
                      <p className="text-xs font-extrabold text-[#181818] mt-0.5">{fmt(p.price)}</p>
                    </div>
                    <button
                      type="button"
                      title={`Tambah ukuran ${sz}`}
                      onClick={() => {
                        addItem({ productId: p.id, sku: p.sku, name: p.name, slug: p.slug, size: sz, price: Number(p.price), imageUrl: p.image_url, qty: 1 }, true);
                        onClose();
                      }}
                      className="p-2 rounded-xl bg-[#181818] text-[#F2C811] hover:bg-neutral-800 cursor-pointer shrink-0"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="px-5 py-3 border-t border-neutral-100 bg-neutral-50 flex items-center justify-between text-xs">
          <span className="text-neutral-500">Tekan <kbd className="px-1.5 py-0.5 bg-white border rounded text-[10px] font-bold">ESC</kbd> untuk menutup</span>
          <Link href="/collections" onClick={onClose} className="font-bold text-[#181818] inline-flex items-center gap-1 hover:underline">
            Lihat Semua Katalog <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
