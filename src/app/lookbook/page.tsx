'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Plus, X } from 'lucide-react';
import { INITIAL_CATALOG } from '@/lib/catalog';
import { useCartStore } from '@/store/cartStore';

const fmt = (n: number) => 'Rp ' + Math.round(Number(n)).toLocaleString('id-ID');

const LOOKS = [
  {
    title: 'LOOK 01 — MONSOON COMMUTER',
    subtitle: 'Komeru Taslan Parka Olive dipadukan celana cargo gelap untuk mobilitas hujan kota.',
    image: '/images/prod-parka.jpg',
    slug: 'komeru-taslan-parka-olive',
    tag: 'OUTERWEAR · WATERPROOF 10.000MM',
    pin: { top: '42%', left: '52%' },
  },
  {
    title: 'LOOK 02 — BROMO TRAIL ANORAK',
    subtitle: 'Bromo Half-Zip Anorak Navy dengan aksen mustard dan saku kanguru besar untuk jalur berangin.',
    image: '/images/prod-anorak.jpg',
    slug: 'bromo-half-zip-anorak-navy',
    tag: 'NEW S/S26 · PULLOVER ANORAK',
    pin: { top: '45%', left: '48%' },
  },
  {
    title: 'LOOK 03 — RIDGE RUNNER',
    subtitle: 'Yukon Heavy Rain Windbreaker two-tone ringan yang mudah dilipat untuk komuter & trail.',
    image: '/images/prod-windbreaker.jpg',
    slug: 'yukon-heavy-rain-windbreaker',
    tag: 'WINDBREAKER · SEAM-SEALED',
    pin: { top: '40%', left: '54%' },
  },
  {
    title: 'LOOK 04 — MODULAR PACK',
    subtitle: 'Denali Roll-Top Rucksack 28L Cordura 1000D dengan kompartemen laptop 16 inci.',
    image: '/images/prod-rucksack.jpg',
    slug: 'denali-roll-top-rucksack-28l',
    tag: 'BAGS · LIFETIME WARRANTY',
    pin: { top: '52%', left: '50%' },
  },
  {
    title: 'LOOK 05 — WEEKENDER ESCAPE',
    subtitle: 'Semeru Weekender Duffel 45L siap menemani perjalanan luar kota maupun short trip akhir pekan.',
    image: '/images/prod-duffel.jpg',
    slug: 'semeru-weekender-duffel-45l',
    tag: 'TRAVEL · 45L CABIN SIZE',
    pin: { top: '55%', left: '50%' },
  },
  {
    title: 'LOOK 06 — EARTH LAYER',
    subtitle: 'Ciremai Heavy Overshirt Flannel dipadukan Merapi Cargo Pants untuk siluet urban outdoor kasual.',
    image: '/images/prod-flannel.jpg',
    slug: 'ciremai-heavy-overshirt-flannel',
    tag: 'APPAREL · HEAVY FLANNEL',
    pin: { top: '44%', left: '49%' },
  },
];

export default function LookbookPage() {
  const [activePin, setActivePin] = useState<string | null>(null);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const addItem = useCartStore((s) => s.addItem);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <section className="relative rounded-3xl overflow-hidden bg-[#141414] text-white min-h-[300px] flex items-end p-8 sm:p-12">
        <img src="/images/hero-editorial.jpg" alt="P&P Urban Co. Lookbook S/S26" className="absolute inset-0 w-full h-full object-cover opacity-55" />
        <div className="relative z-10 max-w-2xl space-y-3">
          <span className="px-3 py-1 rounded-full bg-[#F2C811] text-black text-[11px] font-extrabold uppercase tracking-wider">
            EDITORIAL LOOKBOOK S/S26 · SHOP THE LOOK
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">LINKED IN STYLE. BUILT FOR THE TRAIL.</h1>
          <p className="text-sm text-neutral-200">
            Klik titik pin kuning pada setiap foto editorial untuk melihat detail harga, pilih ukuran, dan langsung masukkan ke keranjang.
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {LOOKS.map((l) => {
          const prod = INITIAL_CATALOG.find((p) => p.slug === l.slug);
          const isOpen = activePin === l.slug;
          const sizes = prod?.sizes_json || ['M', 'L', 'XL'];
          const chosenSize = selectedSizes[l.slug] || sizes[0];

          return (
            <div key={l.slug} className="group rounded-3xl bg-white border border-neutral-200 overflow-hidden flex flex-col shadow-xs hover:shadow-xl transition">
              <div className="relative aspect-[3/4] bg-neutral-100 overflow-hidden">
                <img src={l.image} alt={l.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/75 text-[#F2C811] text-[10px] font-extrabold uppercase tracking-wider">
                  {l.tag}
                </span>

                {/* Interactive Hotspot Pin */}
                <button
                  type="button"
                  onClick={() => setActivePin(isOpen ? null : l.slug)}
                  style={{ top: l.pin.top, left: l.pin.left }}
                  aria-label={`Shop ${l.title}`}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#F2C811] text-black shadow-xl flex items-center justify-center cursor-pointer ring-4 ring-white/70 hover:scale-110 transition"
                >
                  {isOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4 stroke-[3]" />}
                </button>

                {/* Hotspot Popup Card */}
                {isOpen && prod && (
                  <div className="absolute inset-x-3 bottom-3 bg-white/95 backdrop-blur-md rounded-2xl p-3.5 shadow-2xl border border-neutral-200 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-bold uppercase text-neutral-400">{prod.category}</p>
                        <p className="text-xs font-black text-[#181818]">{prod.name}</p>
                        <p className="text-xs font-extrabold text-emerald-700 mt-0.5">{fmt(prod.price)}</p>
                      </div>
                      <button type="button" onClick={() => setActivePin(null)} className="p-1 text-neutral-400 hover:text-black cursor-pointer">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {sizes.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setSelectedSizes((prev) => ({ ...prev, [l.slug]: sz }))}
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                            chosenSize === sz ? 'bg-[#181818] text-[#F2C811] border-[#181818]' : 'bg-white text-neutral-600'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        addItem({
                          productId: prod.id,
                          sku: prod.sku,
                          name: prod.name,
                          slug: prod.slug,
                          size: chosenSize,
                          price: Number(prod.price),
                          imageUrl: prod.image_url,
                          qty: 1,
                        }, true);
                        setActivePin(null);
                      }}
                      className="w-full py-2 rounded-xl bg-[#181818] text-[#F2C811] text-[11px] font-extrabold uppercase flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" /> Tambah ({chosenSize}) ke Cart
                    </button>
                  </div>
                )}
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <h2 className="font-black text-base tracking-tight">{l.title}</h2>
                  <p className="text-xs text-neutral-600 mt-1.5 leading-relaxed">{l.subtitle}</p>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <Link href={`/products/${l.slug}`} className="inline-block w-fit px-5 py-2.5 rounded-full bg-[#141414] text-[#F2C811] text-xs font-extrabold uppercase">
                    Shop This Look →
                  </Link>
                  <button
                    type="button"
                    onClick={() => setActivePin(isOpen ? null : l.slug)}
                    className="text-xs font-bold text-neutral-600 hover:text-black underline cursor-pointer"
                  >
                    {isOpen ? 'Tutup Pin' : 'Quick Shop'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </section>
    </main>
  );
}
