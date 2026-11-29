import React from 'react';
import Link from 'next/link';

const LOOKS = [
  {
    title: 'LOOK 01 — MONSOON COMMUTER',
    subtitle: 'Komeru Taslan Parka Olive dipadukan celana cargo gelap untuk mobilitas hujan kota.',
    image: '/images/prod-parka.jpg',
    slug: 'komeru-taslan-parka-olive',
    tag: 'OUTERWEAR · WATERPROOF 10.000MM',
  },
  {
    title: 'LOOK 02 — BROMO TRAIL ANORAK',
    subtitle: 'Bromo Half-Zip Anorak Navy dengan aksen mustard dan saku kanguru besar untuk jalur berangin.',
    image: '/images/prod-anorak.jpg',
    slug: 'bromo-half-zip-anorak-navy',
    tag: 'NEW S/S26 · PULLOVER ANORAK',
  },
  {
    title: 'LOOK 03 — RIDGE RUNNER',
    subtitle: 'Yukon Heavy Rain Windbreaker two-tone ringan yang mudah dilipat untuk komuter & trail.',
    image: '/images/prod-windbreaker.jpg',
    slug: 'yukon-heavy-rain-windbreaker',
    tag: 'WINDBREAKER · SEAM-SEALED',
  },
  {
    title: 'LOOK 04 — MODULAR PACK',
    subtitle: 'Denali Roll-Top Rucksack 28L Cordura 1000D dengan kompartemen laptop 16 inci.',
    image: '/images/prod-rucksack.jpg',
    slug: 'denali-roll-top-rucksack-28l',
    tag: 'BAGS · LIFETIME WARRANTY',
  },
  {
    title: 'LOOK 05 — WEEKENDER ESCAPE',
    subtitle: 'Semeru Weekender Duffel 45L siap menemani perjalanan luar kota maupun short trip akhir pekan.',
    image: '/images/prod-duffel.jpg',
    slug: 'semeru-weekender-duffel-45l',
    tag: 'TRAVEL · 45L CABIN SIZE',
  },
  {
    title: 'LOOK 06 — EARTH LAYER',
    subtitle: 'Ciremai Heavy Overshirt Flannel dipadukan Merapi Cargo Pants untuk siluet urban outdoor kasual.',
    image: '/images/prod-flannel.jpg',
    slug: 'ciremai-heavy-overshirt-flannel',
    tag: 'APPAREL · HEAVY FLANNEL',
  },
];

export default function LookbookPage() {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <section className="relative rounded-3xl overflow-hidden bg-[#141414] text-white min-h-[300px] flex items-end p-8 sm:p-12">
        <img src="/images/hero-editorial.jpg" alt="P&P Urban Co. Lookbook S/S26" className="absolute inset-0 w-full h-full object-cover opacity-55" />
        <div className="relative z-10 max-w-2xl space-y-3">
          <span className="px-3 py-1 rounded-full bg-[#F2C811] text-black text-[11px] font-extrabold uppercase tracking-wider">EDITORIAL LOOKBOOK S/S26</span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">LINKED IN STYLE. BUILT FOR THE TRAIL.</h1>
          <p className="text-sm text-neutral-200">Eksplorasi gaya urban outdoor P&amp;P Urban Co. — dari jalanan hujan kota hingga jalur perbukitan akhir pekan.</p>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {LOOKS.map((l) => (
          <div key={l.slug} className="group rounded-3xl bg-white border overflow-hidden flex flex-col">
            <div className="relative aspect-[3/4] bg-neutral-100 overflow-hidden">
              <img src={l.image} alt={l.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/75 text-[#F2C811] text-[10px] font-extrabold uppercase tracking-wider">
                {l.tag}
              </span>
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between gap-4">
              <div>
                <h2 className="font-black text-base tracking-tight">{l.title}</h2>
                <p className="text-xs text-neutral-600 mt-1.5 leading-relaxed">{l.subtitle}</p>
              </div>
              <Link href={`/products/${l.slug}`} className="inline-block w-fit px-5 py-2.5 rounded-full bg-[#141414] text-[#F2C811] text-xs font-extrabold uppercase">
                Shop This Look →
              </Link>
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
