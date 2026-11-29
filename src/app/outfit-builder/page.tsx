'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sparkles, Ruler, ShoppingBag, CheckCircle2, Compass } from 'lucide-react';
import { INITIAL_CATALOG, CatalogProduct } from '@/lib/catalog';
import { useCartStore } from '@/store/cartStore';

const fmt = (n: number) => 'Rp ' + Math.round(Number(n)).toLocaleString('id-ID');

type Activity = 'commuter' | 'hiking' | 'casual';
type FitPref = 'regular' | 'oversize';

function recommendSize(heightCm: number, weightKg: number, fit: FitPref): { size: 'S' | 'M' | 'L' | 'XL'; note: string } {
  let idx = 0; // 0=S, 1=M, 2=L, 3=XL
  if (weightKg >= 78 || heightCm >= 180) idx = 3;
  else if (weightKg >= 68 || heightCm >= 173) idx = 2;
  else if (weightKg >= 58 || heightCm >= 165) idx = 1;
  else idx = 0;

  if (fit === 'oversize' && idx < 3) idx += 1;
  const sizes: Array<'S' | 'M' | 'L' | 'XL'> = ['S', 'M', 'L', 'XL'];
  const chosen = sizes[idx];
  const note =
    fit === 'oversize'
      ? `Ukuran ${chosen} memberi siluet boxy/oversize yang lega untuk tinggi ${heightCm} cm & berat ${weightKg} kg, nyaman untuk layering hoodie.`
      : `Ukuran ${chosen} jatuh pas di bahu & dada untuk tinggi ${heightCm} cm & berat ${weightKg} kg (toleransi jahitan ±1–2 cm).`;
  return { size: chosen, note };
}

const OUTFIT_SLUGS: Record<Activity, string[]> = {
  commuter: ['yukon-heavy-rain-windbreaker', 'merapi-technical-cargo-pants', 'kerinci-waterproof-sling-bag-5l'],
  hiking: ['komeru-taslan-parka-olive', 'merapi-technical-cargo-pants', 'denali-roll-top-rucksack-28l'],
  casual: ['ciremai-heavy-overshirt-flannel', 'rinjani-heavyweight-boxy-tee', 'papandayan-5-panel-camp-cap'],
};

export default function OutfitBuilderPage() {
  const [catalog, setCatalog] = useState<CatalogProduct[]>(INITIAL_CATALOG);
  const [height, setHeight] = useState(170);
  const [weight, setWeight] = useState(66);
  const [fit, setFit] = useState<FitPref>('regular');
  const [activity, setActivity] = useState<Activity>('commuter');
  const [addedBundle, setAddedBundle] = useState(false);
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.products) && d.products.length) setCatalog(d.products);
      })
      .catch(() => {});
  }, []);

  const { size, note } = recommendSize(height, weight, fit);
  const targetSlugs = OUTFIT_SLUGS[activity];
  const outfitItems = targetSlugs
    .map((sl) => catalog.find((p) => p.slug === sl))
    .filter((p): p is CatalogProduct => Boolean(p));

  const bundleTotal = outfitItems.reduce((a, b) => a + Number(b.price), 0);
  const estWithPromo = Math.round(bundleTotal * 0.85);

  const addFullOutfit = () => {
    for (const item of outfitItems) {
      const availSizes = item.sizes_json || ['L'];
      const pickedSize = availSizes.includes(size) ? size : availSizes[0] || 'ALL SIZE';
      addItem({
        productId: item.id,
        sku: item.sku,
        name: item.name,
        slug: item.slug,
        size: pickedSize,
        price: Number(item.price),
        imageUrl: item.image_url,
        qty: 1,
      });
    }
    setAddedBundle(true);
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <section className="rounded-3xl bg-[#181818] text-white p-8 sm:p-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F2C811] text-black text-[10px] font-extrabold uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" /> Smart Size &amp; Outfit Assistant
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold">Temukan Ukuran &amp; Paket Outfit Idealmu</h1>
          <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
            Bingung pilih ukuran atau padu-padan? Atur tinggi, berat badan, dan aktivitasmu—sistem kami langsung merekomendasikan ukuran paling pas beserta 1 set outfit siap pakai.
          </p>
        </div>
        <div className="rounded-2xl bg-white/10 border border-white/15 px-6 py-4 text-center shrink-0">
          <p className="text-[10px] uppercase tracking-widest text-[#F2C811] font-bold">Rekomendasi Ukuran</p>
          <p className="font-serif text-5xl font-bold mt-1">{size}</p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Panel Input Profil */}
        <section className="lg:col-span-5 rounded-3xl bg-white border border-neutral-200/80 p-6 sm:p-7 space-y-6 h-fit">
          <h2 className="font-extrabold text-lg flex items-center gap-2">
            <Ruler className="w-5 h-5" /> Profil Ukuran &amp; Gaya
          </h2>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span>Tinggi Badan</span>
              <span className="font-mono text-sm">{height} cm</span>
            </div>
            <input type="range" min={150} max={195} value={height} onChange={(e) => { setHeight(Number(e.target.value)); setAddedBundle(false); }} className="w-full accent-[#181818]" />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span>Berat Badan</span>
              <span className="font-mono text-sm">{weight} kg</span>
            </div>
            <input type="range" min={42} max={110} value={weight} onChange={(e) => { setWeight(Number(e.target.value)); setAddedBundle(false); }} className="w-full accent-[#181818]" />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold">Preferensi Potongan (Fit)</p>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: 'regular', label: 'Regular Fit', desc: 'Pas rapi di badan' },
                { id: 'oversize', label: 'Oversize / Boxy', desc: 'Lega untuk layering' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => { setFit(f.id as FitPref); setAddedBundle(false); }}
                  className={`p-3 rounded-2xl border text-left cursor-pointer transition ${
                    fit === f.id ? 'bg-[#181818] text-white border-[#181818]' : 'bg-neutral-50 hover:bg-neutral-100'
                  }`}
                >
                  <p className="text-xs font-extrabold">{f.label}</p>
                  <p className={`text-[10px] mt-0.5 ${fit === f.id ? 'text-neutral-300' : 'text-neutral-500'}`}>{f.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold flex items-center gap-1.5"><Compass className="w-4 h-4" /> Aktivitas Utama</p>
            <div className="space-y-2">
              {[
                { id: 'commuter', label: 'Komuter Motor & Hujan Kota', desc: 'Windbreaker tahan air + Cargo + Sling 5L' },
                { id: 'hiking', label: 'Hiking, Trekking & Camp', desc: 'Parka 10K + Cargo Ripstop + Rucksack 28L' },
                { id: 'casual', label: 'Hangout & Urban Kasual', desc: 'Overshirt Flannel + Boxy Tee + Camp Cap' },
              ].map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => { setActivity(a.id as Activity); setAddedBundle(false); }}
                  className={`w-full p-3.5 rounded-2xl border text-left cursor-pointer transition ${
                    activity === a.id ? 'bg-[#FEF9DB] border-[#F2C811]' : 'bg-white hover:bg-neutral-50'
                  }`}
                >
                  <p className="text-xs font-extrabold text-[#181818]">{a.label}</p>
                  <p className="text-[11px] text-neutral-500 mt-0.5">{a.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-neutral-50 border text-xs leading-relaxed text-neutral-700">
            <strong className="text-[#181818]">Analisis Ukuran:</strong> {note}
          </div>
        </section>

        {/* Hasil Rekomendasi 1 Set Outfit */}
        <section className="lg:col-span-7 space-y-5">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-neutral-500">REKOMENDASI 1 SET OUTFIT</p>
              <h2 className="font-serif text-2xl font-semibold mt-0.5">Siap Pakai dalam Ukuran {size}</h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {outfitItems.map((item) => {
              const availSizes = item.sizes_json || ['L'];
              const picked = availSizes.includes(size) ? size : availSizes[0] || 'ALL SIZE';
              return (
                <Link key={item.id} href={`/products/${item.slug}`} className="group rounded-2xl bg-white border border-neutral-200/80 overflow-hidden hover:shadow-md transition flex flex-col">
                  <div className="aspect-[3/4] bg-neutral-100 overflow-hidden">
                    <img src={item.image_url} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                  </div>
                  <div className="p-3.5 space-y-1">
                    <p className="text-[10px] font-bold uppercase text-neutral-400">{item.category} · Size {picked}</p>
                    <p className="font-bold text-xs line-clamp-2">{item.name}</p>
                    <p className="font-extrabold text-xs text-[#181818]">{fmt(item.price)}</p>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="rounded-3xl bg-white border border-neutral-200/80 p-6 space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-3 text-xs">
              <div>
                <p className="text-neutral-500">Total 1 Set Outfit ({outfitItems.length} item):</p>
                <p className="text-xl font-black mt-0.5">{fmt(bundleTotal)}</p>
                <p className="text-[11px] text-emerald-700 font-bold mt-0.5">
                  Pakai kode <span className="font-mono underline">LINKED15</span> di Checkout jadi hanya {fmt(estWithPromo)} (+ Gratis Ongkir!)
                </p>
              </div>
              <button
                type="button"
                onClick={addFullOutfit}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#181818] hover:bg-neutral-800 text-[#F2C811] text-xs font-extrabold uppercase tracking-wider cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" /> Masukkan 1 Set ke Keranjang
              </button>
            </div>
            {addedBundle && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-wrap justify-between items-center gap-2 text-xs font-bold text-emerald-800">
                <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" /> Semua item outfit (Size {size}) berhasil masuk keranjang!</span>
                <Link href="/checkout" className="underline text-[#181818]">Lanjut ke Checkout →</Link>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
