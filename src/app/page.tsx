'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CloudRain, ShieldCheck, Truck, Briefcase } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';

interface Product {
  id: string; sku: string; name: string; slug: string; category: string; badge: string;
  price: number; compare_at_price?: number; image_url: string; sizes_json: string[]; stock: number;
}
const fmt = (n: number) => 'Rp ' + Math.round(Number(n)).toLocaleString('id-ID');

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const addItem = useCartStore((s) => s.addItem);
  const [toast, setToast] = useState('');

  useEffect(() => {
    fetch('/api/products').then((r) => r.json()).then((d) => setProducts(d.products || [])).catch(() => {});
  }, []);

  return (
    <main>
      <section className="relative h-[540px] sm:h-[620px] overflow-hidden bg-[#141414]">
        <img src="/images/hero-editorial.jpg" alt="P&P Urban Co. S/S26" className="w-full h-full object-cover opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent" />
        <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-16">
          <div className="max-w-xl">
            <span className="inline-block px-3 py-1 rounded-full bg-[#F2C811] text-black text-[11px] font-extrabold uppercase tracking-widest mb-4">NEW DROP · S/S 2026</span>
            <h1 className="text-4xl sm:text-6xl font-black text-white leading-[1.05]">BUILT FOR THE TRAIL.<br /><span className="text-[#F2C811]">LINKED IN STYLE.</span></h1>
            <p className="mt-4 text-neutral-200 text-sm sm:text-base">Outerwear waterproof 10.000mm dan tas modular Cordura 1000D dengan garansi reparasi seumur hidup.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/collections" className="inline-flex items-center gap-2 bg-[#F2C811] hover:bg-[#e0b80d] text-black font-extrabold text-xs uppercase tracking-wider px-6 py-3.5 rounded-full">
                Jelajahi Katalog <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/lifetime-warranty" className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur border border-white/25 text-white font-bold text-xs uppercase tracking-wider px-6 py-3.5 rounded-full">
                <ShieldCheck className="w-4 h-4 text-[#F2C811]" /> Lifetime Warranty
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="flex items-center gap-3"><CloudRain className="w-5 h-5 text-[#CA8A04]" /><div><p className="font-bold">Waterproof 10K</p><p className="text-neutral-500">Seam-sealed Taslan</p></div></div>
          <div className="flex items-center gap-3"><ShieldCheck className="w-5 h-5 text-[#CA8A04]" /><div><p className="font-bold">Lifetime Warranty</p><p className="text-neutral-500">Reparasi Outerwear &amp; Bags</p></div></div>
          <div className="flex items-center gap-3"><Truck className="w-5 h-5 text-[#CA8A04]" /><div><p className="font-bold">Pengiriman Nasional</p><p className="text-neutral-500">Gudang Bandung &amp; Tangsel</p></div></div>
          <div className="flex items-center gap-3"><Briefcase className="w-5 h-5 text-[#CA8A04]" /><div><p className="font-bold">Corporate / B2B</p><p className="text-neutral-500">Custom Logo MOQ 24 pcs</p></div></div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-neutral-500">LIVE CATALOG FROM DATABASE</p>
            <h2 className="text-3xl font-extrabold mt-1">Top Picks Collection</h2>
          </div>
          <Link href="/collections" className="text-xs font-bold underline">Lihat Semua →</Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.slice(0, 8).map((p) => {
            const defaultSize = Array.isArray(p.sizes_json) && p.sizes_json[0] ? p.sizes_json[0] : 'L';
            return (
              <article key={p.id} className="group rounded-3xl bg-white border border-neutral-200 overflow-hidden shadow-xs hover:shadow-xl transition flex flex-col">
                <Link href={`/products/${p.slug}`} className="relative aspect-[3/4] overflow-hidden bg-neutral-100 block">
                  <img src={p.image_url} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#141414]/90 text-[#F2C811] text-[10px] font-extrabold">{p.badge}</span>
                </Link>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[11px] font-bold uppercase text-neutral-400">{p.category} · Stok {p.stock}</p>
                    <Link href={`/products/${p.slug}`} className="font-bold text-base mt-0.5 block hover:underline">{p.name}</Link>
                    <div className="flex items-baseline gap-2 mt-2">
                      <span className="font-extrabold text-base">{fmt(p.price)}</span>
                      {p.compare_at_price && <span className="text-xs text-neutral-400 line-through">{fmt(p.compare_at_price)}</span>}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      addItem({ productId: p.id, sku: p.sku, name: p.name, slug: p.slug, size: defaultSize, price: Number(p.price), imageUrl: p.image_url, qty: 1 });
                      setToast(`${p.name} (${defaultSize}) masuk keranjang`);
                      setTimeout(() => setToast(''), 2500);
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-16">
          <div className="rounded-3xl bg-[#141414] text-white p-8 flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase text-[#F2C811]">Purna Jual Resmi</span>
              <h3 className="text-2xl font-extrabold mt-2">Lifetime Warranty Repair</h3>
              <p className="text-sm text-neutral-300 mt-2">Reparasi jahitan, resleting YKK, dan buckle gratis (14–21 hari kerja) atau voucher kompensasi 35% untuk Outerwear &amp; Bags.</p>
            </div>
            <Link href="/lifetime-warranty" className="mt-6 self-start bg-[#F2C811] text-black font-extrabold text-xs uppercase px-5 py-3 rounded-full">Ajukan Klaim →</Link>
          </div>
          <div className="rounded-3xl bg-white border border-neutral-200 p-8 flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase text-neutral-500">B2B &amp; Custom Apparel</span>
              <h3 className="text-2xl font-extrabold mt-2">Corporate &amp; Community Order</h3>
              <p className="text-sm text-neutral-600 mt-2">Seragam jaket outdoor &amp; tas custom bordir logo mulai 24 pcs dengan harga grosir bertingkat dan faktur pajak resmi.</p>
            </div>
            <Link href="/corporate" className="mt-6 self-start bg-[#141414] text-[#F2C811] font-extrabold text-xs uppercase px-5 py-3 rounded-full">Hitung Estimasi B2B →</Link>
          </div>
        </div>
      </section>

      {toast && <div className="fixed bottom-5 right-5 z-50 bg-[#141414] text-[#F2C811] px-4 py-3 rounded-2xl text-xs font-bold shadow-xl">{toast}</div>}
    </main>
  );
}
