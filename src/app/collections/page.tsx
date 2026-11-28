'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';

interface Product {
  id: string; sku: string; name: string; slug: string; category: string; badge: string;
  price: number; image_url: string; sizes_json: string[]; stock: number;
}
const fmt = (n: number) => 'Rp ' + Math.round(Number(n)).toLocaleString('id-ID');

export default function CollectionsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cat, setCat] = useState('ALL');
  const [q, setQ] = useState('');
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    fetch('/api/products').then((r) => r.json()).then((d) => setProducts(d.products || []));
  }, []);

  const list = products.filter(
    (p) => (cat === 'ALL' || p.category === cat) && (!q.trim() || p.name.toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-neutral-500">P&amp;P URBAN CO.</p>
          <h1 className="text-3xl font-extrabold mt-1">Semua Koleksi Outdoor</h1>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari produk..." className="pl-9 pr-4 py-2 rounded-full border bg-white text-xs w-52" />
          </div>
          {['ALL', 'Outerwear', 'Bags', 'Apparel'].map((c) => (
            <button key={c} type="button" onClick={() => setCat(c)} className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer ${cat === c ? 'bg-[#141414] text-[#F2C811]' : 'bg-white border'}`}>
              {c === 'ALL' ? 'Semua' : c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {list.map((p) => (
          <article key={p.id} className="rounded-3xl bg-white border overflow-hidden flex flex-col">
            <Link href={`/products/${p.slug}`} className="aspect-[3/4] bg-neutral-100 block overflow-hidden">
              <img src={p.image_url} alt={p.name} className="w-full h-full object-cover hover:scale-105 transition duration-500" />
            </Link>
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase text-neutral-400">{p.category} · Stok {p.stock}</p>
                <Link href={`/products/${p.slug}`} className="font-bold text-base mt-0.5 block hover:underline">{p.name}</Link>
                <p className="font-extrabold text-base mt-2">{fmt(p.price)}</p>
              </div>
              <button
                type="button"
                onClick={() => addItem({ productId: p.id, sku: p.sku, name: p.name, slug: p.slug, size: p.sizes_json?.[0] || 'L', price: Number(p.price), imageUrl: p.image_url, qty: 1 })}
                className="mt-4 w-full py-2.5 rounded-xl bg-[#141414] text-[#F2C811] text-xs font-extrabold uppercase cursor-pointer"
              >
                + Tambah ke Cart
              </button>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
