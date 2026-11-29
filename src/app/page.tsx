'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CloudRain,
  ShieldCheck,
  Truck,
  Briefcase,
  Heart,
  Copy,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';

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

const HERO_SLIDES = [
  {
    image: '/images/hero-trail.jpg',
    leftTitle: 'OUT & ABOUT',
    leftSub: 'S/S26 URBAN TRAIL',
    rightTitle: 'Out there, linked in style.',
    rightSub: 'Outerwear & Trail Series',
    href: '/collections',
  },
  {
    image: '/images/hero-camp.jpg',
    leftTitle: 'RIDGE SERIES',
    leftSub: 'MISTY SUMMIT DROP',
    rightTitle: 'Built for every elevation.',
    rightSub: 'Anorak & Weekender 45L',
    href: '/collections?cat=Outerwear',
  },
  {
    image: '/images/hero-editorial.jpg',
    leftTitle: 'CITY TO TRAIL',
    leftSub: 'WATERPROOF 10.000MM',
    rightTitle: 'Lifetime Warranty Gear.',
    rightSub: 'Parka, Windbreaker & Bags',
    href: '/lookbook',
  },
];

const CATEGORIES = [
  { name: 'Outerwear', desc: 'Parka, Windbreaker & Anorak 10K', image: '/images/prod-anorak.jpg' },
  { name: 'Bags', desc: 'Rucksack 28L, Sling 5L & Duffel 45L', image: '/images/prod-duffel.jpg' },
  { name: 'Apparel', desc: 'Cargo Ripstop, Overshirt & Boxy Tee', image: '/images/prod-cargo.jpg' },
  { name: 'Accessories', desc: 'Camp Cap 5-Panel & Trail Tumbler', image: '/images/prod-cap.jpg' },
];

const FAQS = [
  {
    q: 'Apakah produk Outerwear & Bags benar-benar bergaransi seumur hidup?',
    a: 'Ya! Semua Outerwear dan Bags P&P Urban Co. dilindungi Lifetime Warranty resmi untuk perbaikan jahitan, resleting YKK, dan buckle (estimasi 14–21 hari kerja). Jika kerusakan tidak bisa direparasi, kamu mendapat voucher pengganti 35%.',
  },
  {
    q: 'Bagaimana cara pembayaran dan apakah bisa COD / ambil di outlet?',
    a: 'Kamu bisa membayar via QRIS Instan (GoPay, OVO, DANA, ShopeePay, m-Banking), Transfer Bank, atau pilih metode COD / Click & Collect (gratis ongkir ambil di Outlet Bandung & Tangerang Selatan).',
  },
  {
    q: 'Berapa lama pengiriman dan apakah ada gratis ongkir?',
    a: 'Pesanan yang masuk sebelum pukul 15.00 WIB dikirim di hari yang sama dari gudang Bandung atau Tangsel. Gratis ongkir otomatis untuk belanja minimal Rp 400.000.',
  },
  {
    q: 'Apakah bisa tukar ukuran jika kebesaran atau kekecilan?',
    a: 'Bisa! Penukaran ukuran berlaku hingga 7 hari setelah paket diterima selama hangtag masih utuh dan produk belum dicuci. Hubungi admin lewat tombol Chat WA di pojok kiri bawah.',
  },
];

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [slideIdx, setSlideIdx] = useState(0);
  const addItem = useCartStore((s) => s.addItem);
  const { items: wishItems, toggle: toggleWish } = useWishlistStore();
  const [toast, setToast] = useState('');
  const [copiedPromo, setCopiedPromo] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((d) => setProducts(d.products || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(t);
  }, []);

  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(''), 2500);
  };

  const slide = HERO_SLIDES[slideIdx];

  return (
    <main>
      {/* Full-Screen Editorial Hero Carousel ala Humblezing */}
      <section className="relative h-[78vh] min-h-[540px] max-h-[760px] overflow-hidden bg-[#141414]">
        <img
          key={slide.image}
          src={slide.image}
          alt={slide.leftTitle}
          className="w-full h-full object-cover object-center transition duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/25" />

        {/* Panah Kiri & Kanan Bulat Putih seperti Humblezing */}
        <button
          type="button"
          aria-label="Slide sebelumnya"
          onClick={() => setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
          className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-black flex items-center justify-center shadow-lg cursor-pointer transition"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          aria-label="Slide berikutnya"
          onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
          className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-black flex items-center justify-center shadow-lg cursor-pointer transition"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Konten 3 Kolom Tengah-Panggung ala Humblezing */}
        <div className="absolute inset-0 z-10 max-w-7xl mx-auto px-14 sm:px-20 flex flex-col justify-center">
          <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-6 text-white text-center md:text-left">
            {/* Kiri: Judul Kampanye */}
            <div className="space-y-1">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.25em] text-[#F2C811]">{slide.leftSub}</p>
              <h2 className="text-3xl sm:text-4xl font-black italic tracking-tight drop-shadow">{slide.leftTitle}</h2>
            </div>

            {/* Tengah: Brand Identity Besar & Jelas */}
            <div className="flex flex-col items-center text-center">
              <div className="bg-white/95 px-4 py-2 rounded-2xl shadow-xl mb-3">
                <img src="/images/logo-pp-urban-co.jpg" alt="P&P Urban Co." className="h-12 sm:h-14 w-auto object-contain" />
              </div>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight drop-shadow-lg">P&amp;P Urban Co.</h1>
              <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.3em] text-[#F2C811] mt-1">
                LINKED IN STYLE
              </p>
            </div>

            {/* Kanan: Tagline & CTA */}
            <div className="md:text-right space-y-2">
              <p className="text-lg sm:text-xl font-extrabold drop-shadow">{slide.rightTitle}</p>
              <p className="text-xs text-neutral-200">{slide.rightSub}</p>
              <div className="pt-2 flex md:justify-end justify-center gap-2">
                <Link
                  href={slide.href}
                  className="inline-flex items-center gap-2 bg-[#F2C811] hover:bg-[#e0b80d] text-black font-extrabold text-xs uppercase tracking-wider px-5 py-3 rounded-full shadow-lg"
                >
                  Belanja Sekarang <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Indikator Slide di Bawah */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.leftTitle}
              type="button"
              aria-label={`Slide ${idx + 1}`}
              onClick={() => setSlideIdx(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === slideIdx ? 'w-8 bg-[#F2C811]' : 'w-2 bg-white/60 hover:bg-white'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Value Props Trust Bar */}
      <section className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="flex items-center gap-3"><CloudRain className="w-5 h-5 text-[#CA8A04]" /><div><p className="font-bold">Waterproof 10K</p><p className="text-neutral-500">Seam-sealed Taslan</p></div></div>
          <div className="flex items-center gap-3"><ShieldCheck className="w-5 h-5 text-[#CA8A04]" /><div><p className="font-bold">Lifetime Warranty</p><p className="text-neutral-500">Reparasi Outerwear &amp; Bags</p></div></div>
          <div className="flex items-center gap-3"><Truck className="w-5 h-5 text-[#CA8A04]" /><div><p className="font-bold">Gratis Ongkir</p><p className="text-neutral-500">Min. belanja Rp 400.000</p></div></div>
          <div className="flex items-center gap-3"><Briefcase className="w-5 h-5 text-[#CA8A04]" /><div><p className="font-bold">Corporate / B2B</p><p className="text-neutral-500">Custom Logo MOQ 24 pcs</p></div></div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14">
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-neutral-500">BELANJA PER KATEGORI</p>
            <h2 className="text-2xl sm:text-3xl font-black mt-1">Explore Our Gear</h2>
          </div>
          <Link href="/collections" className="text-xs font-bold underline">Semua Kategori →</Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {CATEGORIES.map((c) => (
            <Link key={c.name} href={`/collections?cat=${c.name}`} className="group relative rounded-3xl overflow-hidden aspect-[4/5] bg-neutral-900">
              <img src={c.image} alt={c.name} className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <p className="font-black text-lg">{c.name}</p>
                <p className="text-[11px] text-neutral-200">{c.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Top Picks Collection */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-neutral-500">KOLEKSI PILIHAN S/S26</p>
            <h2 className="text-2xl sm:text-3xl font-black mt-1">Top Picks Collection</h2>
          </div>
          <Link href="/collections" className="text-xs font-bold underline">Lihat Semua ({products.length}) →</Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.slice(0, 8).map((p) => {
            const defaultSize = Array.isArray(p.sizes_json) && p.sizes_json[0] ? p.sizes_json[0] : 'L';
            const isWished = wishItems.some((w) => w.productId === p.id);
            const discPct = p.compare_at_price && Number(p.compare_at_price) > Number(p.price)
              ? Math.round((1 - Number(p.price) / Number(p.compare_at_price)) * 100)
              : 0;

            return (
              <article key={p.id} className="group rounded-3xl bg-white border border-neutral-200 overflow-hidden shadow-xs hover:shadow-xl transition flex flex-col">
                <div className="relative aspect-[3/4] overflow-hidden bg-neutral-100">
                  <Link href={`/products/${p.slug}`} className="block w-full h-full">
                    <img src={p.image_url} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                  </Link>
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#141414]/90 text-[#F2C811] text-[10px] font-extrabold">{p.badge}</span>
                  {discPct > 0 && (
                    <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded-md bg-red-600 text-white text-[10px] font-extrabold">-{discPct}%</span>
                  )}
                  <button
                    type="button"
                    aria-label="Simpan Favorit"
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
                    <p className="text-[11px] font-bold uppercase text-neutral-400">{p.category} · Stok {p.stock}</p>
                    <Link href={`/products/${p.slug}`} className="font-bold text-base mt-0.5 block hover:underline">{p.name}</Link>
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

        {/* Promo Voucher Strip */}
        <div className="mt-14 rounded-3xl bg-[#FEF9DB] border border-[#F2C811] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#92400E]">PROMO MEMBER S/S26</span>
            <h3 className="text-xl sm:text-2xl font-black mt-1">Diskon 15% Semua Produk + Gratis Ongkir</h3>
            <p className="text-xs text-neutral-700 mt-1">Masukkan kode promo di halaman Checkout untuk potongan langsung 15%.</p>
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText('LINKED15').catch(() => {});
              setCopiedPromo(true);
              notify('Kode promo LINKED15 berhasil disalin!');
              setTimeout(() => setCopiedPromo(false), 2500);
            }}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#141414] text-[#F2C811] font-mono font-extrabold text-xs uppercase cursor-pointer shrink-0"
          >
            {copiedPromo ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedPromo ? 'LINKED15 DISALIN' : 'SALIN KODE: LINKED15'}
          </button>
        </div>

        {/* Lifetime Warranty & B2B */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12">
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

        {/* FAQ Accordion */}
        <div className="mt-14 rounded-3xl bg-white border p-6 sm:p-8 space-y-4">
          <h3 className="text-2xl font-black">Pertanyaan yang Sering Diajukan</h3>
          <div className="divide-y">
            {FAQS.map((f, idx) => (
              <div key={f.q} className="py-3.5">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full flex items-center justify-between text-left font-bold text-sm gap-4 cursor-pointer"
                >
                  <span>{f.q}</span>
                  <ChevronDown className={`w-4 h-4 shrink-0 transition ${openFaq === idx ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === idx && <p className="text-xs text-neutral-600 mt-2 leading-relaxed">{f.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {toast && <div className="fixed bottom-5 right-5 z-50 bg-[#141414] text-[#F2C811] px-4 py-3 rounded-2xl text-xs font-bold shadow-xl">{toast}</div>}
    </main>
  );
}
