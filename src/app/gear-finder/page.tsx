'use client';
import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Compass, CloudRain, Sun, Moon, Mountain, Building2, Plane, Sparkles, ShoppingBag, RotateCcw, CheckCircle2 } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';

interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  category: string;
  price: number;
  image_url: string;
  description?: string;
  sizes_json?: string[];
  stock: number;
}

const fmt = (n: number) => 'Rp ' + Math.round(Number(n || 0)).toLocaleString('id-ID');

const ACTIVITIES = [
  { id: 'commute', label: 'City Commute & Kerja', desc: 'Ringkas, rapi, siap hujan ringan di jalan', icon: <Building2 className="w-5 h-5" /> },
  { id: 'trail', label: 'Hiking & Urban Trail', desc: 'Tahan angin, durabilitas tinggi, saku teknis', icon: <Mountain className="w-5 h-5" /> },
  { id: 'travel', label: 'Weekend Escape & Travel', desc: 'Modular, ringan dilipat, kapasitas lega', icon: <Plane className="w-5 h-5" /> },
];

const WEATHERS = [
  { id: 'rain', label: 'Hujan & Angin Kencang', desc: 'Prioritas waterproof 10K & seam-sealed', icon: <CloudRain className="w-5 h-5" /> },
  { id: 'hot', label: 'Panas & Lembap Tropis', desc: 'Prioritas breathable, quick-dry, anti-UV', icon: <Sun className="w-5 h-5" /> },
  { id: 'cold', label: 'Dingin Malam / Dataran Tinggi', desc: 'Prioritas insulasi fleece & layering hangat', icon: <Moon className="w-5 h-5" /> },
];

const BUDGETS = [
  { id: 'hemat', label: 'Efisien (< Rp 350rb / item)', max: 350000 },
  { id: 'mid', label: 'Seimbang (Rp 350rb – 600rb)', max: 600000 },
  { id: 'pro', label: 'All-Out Flagship (Semua Harga)', max: 9999999 },
];

function scoreProduct(p: Product, activity: string, weather: string, maxBudget: number): number {
  let score = 68;
  const text = `${p.name} ${p.category} ${p.description || ''}`.toLowerCase();

  if (Number(p.price) <= maxBudget) score += 12;
  else score -= 12;

  if (weather === 'rain' && /(waterproof|parka|anorak|windbreaker|shell|hujan|sling)/.test(text)) score += 15;
  if (weather === 'hot' && /(tee|shorts|boonie|cap|packable|tumbler|cargo)/.test(text)) score += 15;
  if (weather === 'cold' && /(fleece|flannel|parka|vest|hood|thermal)/.test(text)) score += 15;

  if (activity === 'commute' && /(totepack|sling|windbreaker|tee|tumbler|cap)/.test(text)) score += 10;
  if (activity === 'trail' && /(rucksack|cargo|parka|anorak|boonie|fleece|vest)/.test(text)) score += 10;
  if (activity === 'travel' && /(duffel|totepack|packable|shorts|flannel|sling)/.test(text)) score += 10;

  return Math.max(55, Math.min(99, score));
}

export default function GearFinderPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [activity, setActivity] = useState('commute');
  const [weather, setWeather] = useState('rain');
  const [budget, setBudget] = useState('mid');
  const [addedBundle, setAddedBundle] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.products)) setProducts(d.products.filter((p: Product) => p.stock > 0));
      })
      .catch(() => {});
  }, []);

  const maxBudget = BUDGETS.find((b) => b.id === budget)?.max || 9999999;

  const ranked = useMemo(() => {
    return products
      .map((p) => ({ ...p, match: scoreProduct(p, activity, weather, maxBudget) }))
      .sort((a, b) => b.match - a.match);
  }, [products, activity, weather, maxBudget]);

  // Pick a balanced 3-piece kit (Outerwear/Apparel + Bag + Accessory)
  const bundle = useMemo(() => {
    const picked: Array<Product & { match: number }> = [];
    const wantCats = ['Outerwear', 'Bags', 'Apparel', 'Accessories'];
    for (const cat of wantCats) {
      const found = ranked.find((p) => p.category.toLowerCase() === cat.toLowerCase() && !picked.some((x) => x.id === p.id));
      if (found) picked.push(found);
      if (picked.length >= 3) break;
    }
    while (picked.length < 3 && ranked.length > picked.length) {
      const next = ranked.find((p) => !picked.some((x) => x.id === p.id));
      if (!next) break;
      picked.push(next);
    }
    return picked;
  }, [ranked]);

  const bundleTotal = bundle.reduce((sum, p) => sum + Number(p.price), 0);

  const addBundleToCart = () => {
    for (const p of bundle) {
      const defaultSize = Array.isArray(p.sizes_json) && p.sizes_json.length ? p.sizes_json[Math.min(1, p.sizes_json.length - 1)] : 'L';
      addItem(
        {
          productId: p.id,
          sku: p.sku,
          name: p.name,
          slug: p.slug,
          size: defaultSize,
          price: Number(p.price),
          imageUrl: p.image_url,
          qty: 1,
        },
        false
      );
    }
    setAddedBundle(true);
    openCart();
    setTimeout(() => setAddedBundle(false), 3500);
  };

  return (
    <main className="max-w-5xl mx-auto px-4 py-12 space-y-10">
      <div className="rounded-3xl bg-[#141414] text-white p-7 sm:p-10 flex flex-wrap items-center justify-between gap-6">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F2C811]/15 text-[#F2C811] text-[11px] font-extrabold uppercase tracking-wider">
            <Compass className="w-3.5 h-3.5" /> Smart Gear Finder · 10 Detik
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-3 leading-tight">Temukan Set Gear Ideal Sesuai Medan & Cuacamu</h1>
          <p className="text-xs sm:text-sm text-neutral-300 mt-2">
            Pilih aktivitas, kondisi cuaca, dan budget—sistem otomatis menghitung skor kecocokan dari stok live PostgreSQL kami.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setActivity('commute');
            setWeather('rain');
            setBudget('mid');
          }}
          className="px-4 py-2.5 rounded-full border border-white/20 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-white/10 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset Pilihan
        </button>
      </div>

      {/* Step Controls */}
      <div className="grid md:grid-cols-3 gap-5">
        <div className="rounded-2xl bg-white border p-5 space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-wider text-neutral-500">1. Aktivitas Utama</p>
          {ACTIVITIES.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setActivity(a.id)}
              className={`w-full text-left p-3 rounded-xl border flex items-start gap-3 transition cursor-pointer ${
                activity === a.id ? 'bg-[#141414] text-white border-[#141414]' : 'bg-neutral-50 hover:bg-neutral-100'
              }`}
            >
              <div className={activity === a.id ? 'text-[#F2C811]' : 'text-neutral-600'}>{a.icon}</div>
              <div>
                <p className="text-xs font-extrabold">{a.label}</p>
                <p className={`text-[11px] mt-0.5 ${activity === a.id ? 'text-neutral-300' : 'text-neutral-500'}`}>{a.desc}</p>
              </div>
            </button>
          ))}
        </div>

        <div className="rounded-2xl bg-white border p-5 space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-wider text-neutral-500">2. Kondisi Cuaca</p>
          {WEATHERS.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => setWeather(w.id)}
              className={`w-full text-left p-3 rounded-xl border flex items-start gap-3 transition cursor-pointer ${
                weather === w.id ? 'bg-[#141414] text-white border-[#141414]' : 'bg-neutral-50 hover:bg-neutral-100'
              }`}
            >
              <div className={weather === w.id ? 'text-[#F2C811]' : 'text-neutral-600'}>{w.icon}</div>
              <div>
                <p className="text-xs font-extrabold">{w.label}</p>
                <p className={`text-[11px] mt-0.5 ${weather === w.id ? 'text-neutral-300' : 'text-neutral-500'}`}>{w.desc}</p>
              </div>
            </button>
          ))}
        </div>

        <div className="rounded-2xl bg-white border p-5 space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-wider text-neutral-500">3. Target Budget</p>
          {BUDGETS.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setBudget(b.id)}
              className={`w-full text-left p-3.5 rounded-xl border transition cursor-pointer ${
                budget === b.id ? 'bg-[#141414] text-[#F2C811] border-[#141414]' : 'bg-neutral-50 hover:bg-neutral-100 text-[#181818]'
              }`}
            >
              <p className="text-xs font-extrabold">{b.label}</p>
            </button>
          ))}
          <div className="pt-2 border-t text-[11px] text-neutral-500">
            Tip: Belanja di atas <strong>Rp 400.000</strong> otomatis dapat <strong>Gratis Ongkir</strong> + pakai kode <strong>LINKED15</strong> (-15%).
          </div>
        </div>
      </div>

      {/* Recommended 3-Piece Kit */}
      <section className="rounded-3xl bg-white border p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-700">
              <Sparkles className="w-4 h-4" /> REKOMENDASI KIT TERBAIK UNTUKMU
            </span>
            <h2 className="text-2xl font-extrabold mt-1">Set 3-Piece Siap Berangkat</h2>
          </div>
          {bundle.length > 0 && (
            <button
              type="button"
              onClick={addBundleToCart}
              className="px-6 py-3 rounded-full bg-[#141414] text-[#F2C811] text-xs font-extrabold uppercase inline-flex items-center gap-2 cursor-pointer shadow-sm"
            >
              {addedBundle ? <CheckCircle2 className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
              {addedBundle ? 'Ditambahkan ke Keranjang!' : `Tambah Semua (${fmt(bundleTotal)})`}
            </button>
          )}
        </div>

        <div className="grid sm:grid-cols-3 gap-5">
          {bundle.map((p) => (
            <div key={p.id} className="rounded-2xl border overflow-hidden flex flex-col bg-neutral-50/50">
              <Link href={`/products/${p.slug}`} className="relative aspect-[4/3] bg-neutral-100 block overflow-hidden">
                <img src={p.image_url} alt={p.name} className="w-full h-full object-cover hover:scale-105 transition duration-300" />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-extrabold shadow">
                  {p.match}% Cocok
                </span>
              </Link>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">{p.category}</p>
                  <Link href={`/products/${p.slug}`} className="font-extrabold text-sm hover:underline mt-0.5 block">
                    {p.name}
                  </Link>
                </div>
                <div className="flex items-center justify-between pt-2 border-t">
                  <span className="font-extrabold text-sm">{fmt(p.price)}</span>
                  <Link href={`/products/${p.slug}`} className="text-xs font-bold underline">
                    Lihat Detail →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
