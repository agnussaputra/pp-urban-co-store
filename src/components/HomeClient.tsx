'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import DropCountdownBar from '@/components/DropCountdownBar';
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

const HERO_SLIDES = [
  {
    image: '/images/hero-trail.jpg',
    leftTitle: 'Out & About',
    leftSub: 'S/S26 Urban Trail',
    rightTitle: 'Out there, linked in style.',
    rightSub: 'Outerwear & Trail Series',
    href: '/collections',
  },
  {
    image: '/images/hero-camp.jpg',
    leftTitle: 'Ridge Series',
    leftSub: 'Misty Summit Drop',
    rightTitle: 'Built for every elevation.',
    rightSub: 'Anorak & Weekender 45L',
    href: '/collections?cat=Outerwear',
  },
  {
    image: '/images/hero-editorial.jpg',
    leftTitle: 'City to Trail',
    leftSub: 'Waterproof 10.000mm',
    rightTitle: 'Lifetime Warranty Gear.',
    rightSub: 'Parka, Windbreaker & Bags',
    href: '/lookbook',
  },
];

const CATEGORIES = [
  { name: 'Outerwear', desc: 'Parka, Windbreaker & Anorak', image: '/images/prod-anorak.jpg' },
  { name: 'Bags', desc: 'Rucksack 28L, Sling 5L & Duffel', image: '/images/prod-duffel.jpg' },
  { name: 'Apparel', desc: 'Cargo Ripstop, Flannel & Tee', image: '/images/prod-cargo.jpg' },
  { name: 'Accessories', desc: 'Camp Cap & Trail Tumbler', image: '/images/prod-cap.jpg' },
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

export default function HomeClient({ initialProducts, initialHero }: { initialProducts: Product[]; initialHero: string[] }) {
  const [products] = useState<Product[]>(initialProducts.length ? initialProducts : INITIAL_CATALOG);
  const [slideIdx, setSlideIdx] = useState(0);
  const [customHero] = useState<string[]>(initialHero);
  const addItem = useCartStore((s) => s.addItem);
  const { items: wishItems, toggle: toggleWish } = useWishlistStore();
  const [toast, setToast] = useState('');
  const [copiedPromo, setCopiedPromo] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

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

  const baseSlide = HERO_SLIDES[slideIdx];
  const slide = { ...baseSlide, image: customHero[slideIdx] || baseSlide.image };

  return (
    <main>
      {/* Full-Screen Editorial Hero ala Humblezing — Tanpa Kotak Putih */}
      <section className="relative h-[82vh] min-h-[540px] max-h-[780px] overflow-hidden bg-[#181818]">
        <img
          key={slide.image}
          src={slide.image}
          alt={slide.leftTitle}
          className="w-full h-full object-cover object-center transition duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/30 to-black/65" />

        {/* Panah Kiri & Kanan Minimalis seperti Humblezing */}
        <button
          type="button"
          aria-label="Slide sebelumnya"
          onClick={() => setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
          className="absolute left-2.5 sm:left-7 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/85 hover:bg-white text-black flex items-center justify-center shadow-md cursor-pointer transition"
        >
          <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
        <button
          type="button"
          aria-label="Slide berikutnya"
          onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
          className="absolute right-2.5 sm:right-7 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/85 hover:bg-white text-black flex items-center justify-center shadow-md cursor-pointer transition"
        >
          <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Editorial 3-Kolom Bersih Tanpa Kotak Putih */}
        <div className="absolute inset-0 z-10 max-w-7xl mx-auto px-12 sm:px-20 flex flex-col justify-center">
          <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-8 text-white text-center md:text-left">
            {/* Kiri: Judul Kampanye Serif Miring */}
            <div className="space-y-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-white/80">{slide.leftSub}</p>
              <h2 className="font-serif italic text-3xl sm:text-5xl font-semibold tracking-tight drop-shadow-sm">
                {slide.leftTitle}
              </h2>
            </div>

            {/* Tengah: Logo Transparan + Wordmark Serif Editorial */}
            <div className="flex flex-col items-center text-center">
              <img
                src="/images/logo-icon-transparent.png"
                alt="P&P Urban Co."
                className="h-11 sm:h-14 w-auto object-contain drop-shadow-[0_4px_16px_rgba(0,0,0,0.45)] mb-2"
              />
              <h1 className="font-serif text-3xl sm:text-[42px] font-semibold tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)] leading-none">
                P&amp;P Urban Co.
              </h1>
              <p className="text-[10px] font-medium uppercase tracking-[0.34em] text-white/85 mt-2">
                Linked In Style
              </p>
            </div>

            {/* Kanan: Subjudul Editorial & Tombol Halus */}
            <div className="md:text-right space-y-2.5">
              <p className="text-base sm:text-lg font-medium text-white drop-shadow-sm">{slide.rightTitle}</p>
              <p className="text-xs text-white/80 tracking-wide">{slide.rightSub}</p>
              <div className="pt-1 flex md:justify-end justify-center">
                <Link
                  href={slide.href}
                  className="inline-flex items-center gap-2 border border-white/80 bg-black/20 hover:bg-white hover:text-[#181818] backdrop-blur-xs text-white font-semibold text-[11px] uppercase tracking-[0.16em] px-6 py-3 rounded-full transition"
                >
                  Jelajahi Koleksi <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Indikator Slide Halus */}
        <div className="absolute bottom-7 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.leftTitle}
              type="button"
              aria-label={`Slide ${idx + 1}`}
              onClick={() => setSlideIdx(idx)}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                idx === slideIdx ? 'w-8 bg-white' : 'w-2 bg-white/45 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      </section>

      <DropCountdownBar />

      {/* Value Props Trust Bar */}
      <section className="bg-white border-b border-neutral-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-5 text-xs">
          <div className="flex items-center gap-3.5"><CloudRain className="w-5 h-5 text-neutral-700 shrink-0" /><div><p className="font-semibold text-[#181818]">Waterproof 10K</p><p className="text-neutral-500 text-[11px]">Seam-sealed Taslan Crinkle</p></div></div>
          <div className="flex items-center gap-3.5"><ShieldCheck className="w-5 h-5 text-neutral-700 shrink-0" /><div><p className="font-semibold text-[#181818]">Lifetime Warranty</p><p className="text-neutral-500 text-[11px]">Reparasi Outerwear &amp; Bags</p></div></div>
          <div className="flex items-center gap-3.5"><Truck className="w-5 h-5 text-neutral-700 shrink-0" /><div><p className="font-semibold text-[#181818]">Gratis Ongkir</p><p className="text-neutral-500 text-[11px]">Min. belanja Rp 400.000</p></div></div>
          <div className="flex items-center gap-3.5"><Briefcase className="w-5 h-5 text-neutral-700 shrink-0" /><div><p className="font-semibold text-[#181818]">Corporate / B2B</p><p className="text-neutral-500 text-[11px]">Custom Logo MOQ 24 pcs</p></div></div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-500">Kategori</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#181818] mt-1">Explore Our Gear</h2>
          </div>
          <Link href="/collections" className="text-xs font-semibold text-neutral-600 hover:text-black underline underline-offset-4">Semua Kategori →</Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {CATEGORIES.map((c) => (
            <Link key={c.name} href={`/collections?cat=${c.name}`} className="group relative rounded-2xl overflow-hidden aspect-[4/5] bg-neutral-900">
              <img src={c.image} alt={c.name} className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <p className="font-serif text-xl font-semibold">{c.name}</p>
                <p className="text-[11px] text-white/80 mt-0.5">{c.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Top Picks Collection */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-500">Koleksi Pilihan S/S26</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#181818] mt-1">Top Picks Collection</h2>
          </div>
          <Link href="/collections" className="text-xs font-semibold text-neutral-600 hover:text-black underline underline-offset-4">Lihat Semua ({products.length}) →</Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.slice(0, 8).map((p) => {
            const defaultSize = Array.isArray(p.sizes_json) && p.sizes_json[0] ? p.sizes_json[0] : 'L';
            const isWished = wishItems.some((w) => w.productId === p.id);
            const discPct = p.compare_at_price && Number(p.compare_at_price) > Number(p.price)
              ? Math.round((1 - Number(p.price) / Number(p.compare_at_price)) * 100)
              : 0;

            return (
              <article key={p.id} className="group rounded-2xl bg-white border border-neutral-200/80 overflow-hidden hover:shadow-lg transition duration-300 flex flex-col">
                <div className="relative aspect-[3/4] overflow-hidden bg-neutral-100">
                  <Link href={`/products/${p.slug}`} className="block w-full h-full">
                    <img src={p.image_url} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-700" />
                  </Link>
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#181818]/85 text-white text-[10px] font-semibold tracking-wider uppercase">{p.badge}</span>
                  {discPct > 0 && (
                    <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-bold">-{discPct}%</span>
                  )}
                  <button
                    type="button"
                    aria-label="Simpan Favorit"
                    onClick={() => {
                      toggleWish({ productId: p.id, slug: p.slug, name: p.name, price: Number(p.price), imageUrl: p.image_url, category: p.category });
                      notify(isWished ? 'Dihapus dari Favorit' : 'Disimpan ke Favorit');
                    }}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-xs cursor-pointer transition"
                  >
                    <Heart className={`w-4 h-4 ${isWished ? 'fill-red-500 text-red-500' : 'text-neutral-700'}`} />
                  </button>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">{p.category} · Stok {p.stock}</p>
                    <Link href={`/products/${p.slug}`} className="font-semibold text-[15px] text-[#181818] mt-1 block hover:underline underline-offset-2">{p.name}</Link>
                    <div className="flex items-baseline gap-2 mt-2">
                      <span className="font-bold text-sm text-[#181818]">{fmt(p.price)}</span>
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
                    className="mt-4 w-full py-2.5 rounded-xl bg-[#181818] hover:bg-neutral-800 text-white text-[11px] font-semibold uppercase tracking-wider cursor-pointer transition"
                  >
                    + Tambah ke Keranjang
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Promo Voucher Strip */}
        <div className="mt-16 rounded-3xl bg-[#F4F1E8] border border-neutral-200 p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-500">Promo Member S/S26</p>
            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#181818] mt-1">Diskon 15% Semua Produk + Gratis Ongkir</h3>
            <p className="text-xs text-neutral-600 mt-1.5">Salin kode promo di samping lalu tempel di halaman Checkout.</p>
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText('LINKED15').catch(() => {});
              setCopiedPromo(true);
              notify('Kode promo LINKED15 berhasil disalin!');
              setTimeout(() => setCopiedPromo(false), 2500);
            }}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#181818] hover:bg-neutral-800 text-[#F2C811] font-mono font-bold text-xs uppercase tracking-wider cursor-pointer shrink-0 transition"
          >
            {copiedPromo ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedPromo ? 'LINKED15 DISALIN' : 'SALIN KODE: LINKED15'}
          </button>
        </div>

        {/* Lifetime Warranty & B2B */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12">
          <div className="rounded-3xl bg-[#181818] text-white p-8 sm:p-10 flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F2C811]">Purna Jual Resmi</span>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold mt-2">Lifetime Warranty Repair</h3>
              <p className="text-sm text-neutral-300 mt-3 leading-relaxed">Reparasi jahitan, resleting YKK, dan buckle gratis (14–21 hari kerja) atau voucher kompensasi 35% untuk Outerwear &amp; Bags.</p>
            </div>
            <Link href="/lifetime-warranty" className="mt-7 self-start border border-white/70 hover:bg-white hover:text-[#181818] text-white font-semibold text-xs uppercase tracking-wider px-6 py-3 rounded-full transition">Ajukan Klaim →</Link>
          </div>
          <div className="rounded-3xl bg-white border border-neutral-200/80 p-8 sm:p-10 flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-500">B2B &amp; Custom Apparel</span>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#181818] mt-2">Corporate &amp; Community Order</h3>
              <p className="text-sm text-neutral-600 mt-3 leading-relaxed">Seragam jaket outdoor &amp; tas custom bordir logo mulai 24 pcs dengan harga grosir bertingkat dan faktur pajak resmi.</p>
            </div>
            <Link href="/corporate" className="mt-7 self-start bg-[#181818] hover:bg-neutral-800 text-white font-semibold text-xs uppercase tracking-wider px-6 py-3 rounded-full transition">Hitung Estimasi B2B →</Link>
          </div>
        </div>


        {/* Smart Size & Outfit Builder Spotlight */}
        <div className="mt-12 rounded-3xl bg-gradient-to-r from-[#181818] via-[#222222] to-[#181818] text-white p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="inline-block px-3 py-1 rounded-full bg-[#F2C811] text-black text-[10px] font-extrabold uppercase tracking-widest">FITUR PINTAR P&amp;P</span>
            <h3 className="font-serif text-2xl sm:text-3xl font-semibold">Asisten Pilih Ukuran &amp; Paket Outfit</h3>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              Masukkan tinggi &amp; berat badanmu—sistem otomatis menentukan ukuran paling pas (S–XL) dan menyusun 1 set outfit siap pakai sesuai aktivitasmu.
            </p>
          </div>
          <Link href="/outfit-builder" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#F2C811] hover:bg-[#e0b80d] text-black text-xs font-extrabold uppercase tracking-wider shrink-0 transition">
            Coba Outfit Builder <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* FAQ Accordion */}
        <div className="mt-14 rounded-3xl bg-white border border-neutral-200/80 p-7 sm:p-10 space-y-4">
          <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#181818]">Pertanyaan yang Sering Diajukan</h3>
          <div className="divide-y divide-neutral-200/70">
            {FAQS.map((f, idx) => (
              <div key={f.q} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full flex items-center justify-between text-left font-semibold text-sm text-[#181818] gap-4 cursor-pointer"
                >
                  <span>{f.q}</span>
                  <ChevronDown className={`w-4 h-4 text-neutral-500 shrink-0 transition ${openFaq === idx ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === idx && <p className="text-xs text-neutral-600 mt-2.5 leading-relaxed">{f.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {toast && <div className="fixed bottom-5 right-5 z-50 bg-[#181818] text-white px-4 py-3 rounded-2xl text-xs font-semibold shadow-xl">{toast}</div>}
    </main>
  );
}
