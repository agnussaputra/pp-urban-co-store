'use client';
import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Star, Heart, Ruler, X, Share2, CloudRain, Wind, ShieldCheck, Sparkles, Download } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { INITIAL_CATALOG } from '@/lib/catalog';
import { downloadIGStoryPoster } from '@/lib/storyPoster';

interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  category: string;
  badge: string;
  price: number;
  compare_at_price?: number;
  description: string;
  specs_json: string[];
  sizes_json: string[];
  image_url: string;
  stock: number;
}

interface Review {
  id: string;
  reviewer_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

const fmt = (n: number) => 'Rp ' + Math.round(Number(n)).toLocaleString('id-ID');

export default function ProductDetailPage() {
  const params = useParams();
  const slug = String(params.slug || '');
  const initialMatch = INITIAL_CATALOG.find((p) => p.slug === slug) || null;
  const [product, setProduct] = useState<Product | null>(initialMatch);
  const [related, setRelated] = useState<Product[]>(INITIAL_CATALOG.filter((p) => p.slug !== slug).slice(0, 4));
  const [size, setSize] = useState('L');
  const [added, setAdded] = useState(false);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [showQuickFit, setShowQuickFit] = useState(false);
  const [fitH, setFitH] = useState(170);
  const [fitW, setFitW] = useState(65);
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [revName, setRevName] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revDone, setRevDone] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const { items: wishItems, toggle: toggleWish } = useWishlistStore();

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((d) => {
        const all: Product[] = d.products || [];
        const found = all.find((p) => p.slug === slug);
        if (found) {
          setProduct(found);
          setSize(found.sizes_json?.[0] || 'L');
          setRelated(all.filter((p) => p.id !== found.id).slice(0, 4));
          fetch(`/api/reviews?productId=${found.id}`)
            .then((r) => r.json())
            .then((rv) => setReviews(rv.reviews || []))
            .catch(() => {});
        }
      });
  }, [slug]);

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: product.id, reviewerName: revName, rating: revRating, comment: revComment }),
    });
    const d = await res.json();
    if (res.ok && d.review) {
      setReviews((prev) => [d.review, ...prev]);
      setRevName('');
      setRevComment('');
      setRevDone(true);
    }
  };

  if (!product) return <div className="max-w-5xl mx-auto px-4 py-20 text-center text-sm text-neutral-500">Memuat detail produk...</div>;

  useEffect(() => {
    if (!product) return;
    try {
      const key = 'pp-recently-viewed-v1';
      const raw = JSON.parse(localStorage.getItem(key) || '[]') as Product[];
      const next = [product, ...raw.filter((x) => x.slug !== product.slug)].slice(0, 5);
      localStorage.setItem(key, JSON.stringify(next));
      setRecentProducts(next.filter((x) => x.slug !== product.slug).slice(0, 4));
    } catch {}
  }, [product]);

  const quickFitSize = (() => {
    const score = fitH * 0.45 + fitW * 0.85;
    if (score < 123) return 'S';
    if (score < 135) return 'M';
    if (score < 149) return 'L';
    return 'XL';
  })();

  const avgRating = reviews.length ? (reviews.reduce((a, b) => a + b.rating, 0) / reviews.length).toFixed(1) : '5.0';
  const isWished = wishItems.some((w) => w.productId === product.id);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <Link href="/collections" className="text-xs font-bold text-neutral-500 hover:text-black">
        ← Kembali ke Katalog
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 bg-white rounded-3xl border p-6 sm:p-8">
        <img src={product.image_url} alt={product.name} className="w-full aspect-[3/4] object-cover rounded-2xl bg-neutral-100" />
        <div className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-[#FEF9DB] text-[#92400E] text-xs font-bold">
                {product.category} · {product.badge}
              </span>
              <button
                type="button"
                onClick={() => toggleWish({ productId: product.id, slug: product.slug, name: product.name, price: Number(product.price), imageUrl: product.image_url, category: product.category })}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold cursor-pointer hover:bg-neutral-50"
              >
                <Heart className={`w-3.5 h-3.5 ${isWished ? 'fill-red-500 text-red-500' : ''}`} />
                {isWished ? 'Tersimpan' : 'Favorit'}
              </button>
            </div>
            <h1 className="text-3xl font-black mt-3">{product.name}</h1>
            <div className="flex items-center gap-2 mt-2 text-xs">
              <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" /> {avgRating}
              </span>
              <span className="text-neutral-400">({reviews.length} ulasan)</span>
              <span className="text-neutral-300">|</span>
              <span className="font-mono text-neutral-500">SKU: {product.sku} · Stok {product.stock}</span>
              {product.stock <= 5 && product.stock > 0 && <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-bold text-[10px]">Stok Terbatas!</span>}
            </div>
            <div className="flex items-baseline gap-3 mt-4">
              <span className="text-2xl font-black">{fmt(product.price)}</span>
              {product.compare_at_price && Number(product.compare_at_price) > Number(product.price) && (
                <span className="text-sm text-neutral-400 line-through">{fmt(product.compare_at_price)}</span>
              )}
            </div>
            <p className="text-sm text-neutral-600 mt-4 leading-relaxed">{product.description}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {(product.specs_json || []).map((s) => (
                <span key={s} className="px-3 py-1 rounded-lg bg-neutral-100 text-xs font-semibold">
                  {s}
                </span>
              ))}
            </div>

            {/* Weather Rating & Care Guide Icons */}
            <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="rounded-xl bg-[#F8F7F4] border border-neutral-200/80 p-2.5 text-center">
                <CloudRain className="w-4 h-4 mx-auto text-[#181818]" />
                <p className="text-[10px] font-extrabold mt-1">Water-Repellent</p>
                <p className="text-[9px] text-neutral-500">Tahan Hujan Ringan–Sedang</p>
              </div>
              <div className="rounded-xl bg-[#F8F7F4] border border-neutral-200/80 p-2.5 text-center">
                <Wind className="w-4 h-4 mx-auto text-[#181818]" />
                <p className="text-[10px] font-extrabold mt-1">Windproof</p>
                <p className="text-[9px] text-neutral-500">Nyaman Komuter Motor</p>
              </div>
              <div className="rounded-xl bg-[#F8F7F4] border border-neutral-200/80 p-2.5 text-center">
                <ShieldCheck className="w-4 h-4 mx-auto text-emerald-700" />
                <p className="text-[10px] font-extrabold mt-1">Lifetime Warranty</p>
                <p className="text-[9px] text-neutral-500">Gratis Reparasi Jahitan</p>
              </div>
              <div className="rounded-xl bg-[#F8F7F4] border border-neutral-200/80 p-2.5 text-center">
                <Sparkles className="w-4 h-4 mx-auto text-amber-600" />
                <p className="text-[10px] font-extrabold mt-1">Care Guide</p>
                <p className="text-[9px] text-neutral-500">Cuci dingin, tanpa pemutih</p>
              </div>
            </div>
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold uppercase">Pilih Ukuran:</p>
                <div className="flex items-center gap-3">
                  <button type="button" onClick={() => setShowQuickFit((v) => !v)} className="text-xs font-bold text-amber-700 hover:text-black underline cursor-pointer">
                    {showQuickFit ? 'Tutup Cek Ukuran' : 'Cek Ukuran Cepat'}
                  </button>
                  <button type="button" onClick={() => setShowSizeGuide(true)} className="inline-flex items-center gap-1 text-xs font-bold underline cursor-pointer text-neutral-600 hover:text-black">
                    <Ruler className="w-3.5 h-3.5" /> Panduan Ukuran
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {(product.sizes_json || ['M', 'L', 'XL']).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSize(sz)}
                    className={`px-5 py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${size === sz ? 'bg-[#141414] text-[#F2C811] border-[#141414]' : 'bg-white'}`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
              {showQuickFit && (
                <div className="mt-3 p-3.5 rounded-2xl bg-[#FAF8F2] border border-amber-200 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-neutral-800">Rekomendasi Ukuran Cepat</span>
                    <button
                      type="button"
                      onClick={() => {
                        if ((product.sizes_json || []).includes(quickFitSize)) setSize(quickFitSize);
                        setShowQuickFit(false);
                      }}
                      className="px-2.5 py-1 rounded-full bg-[#181818] text-[#F2C811] text-[10px] font-extrabold cursor-pointer"
                    >
                      Pakai Ukuran {quickFitSize}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="space-y-1">
                      <span className="text-[11px] font-bold text-neutral-600">Tinggi: {fitH} cm</span>
                      <input type="range" min={150} max={195} value={fitH} onChange={(e) => setFitH(Number(e.target.value))} className="w-full accent-[#181818]" />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] font-bold text-neutral-600">Berat: {fitW} kg</span>
                      <input type="range" min={45} max={110} value={fitW} onChange={(e) => setFitW(Number(e.target.value))} className="w-full accent-[#181818]" />
                    </label>
                  </div>
                  <p className="text-[11px] text-neutral-600">
                    Saran untukmu: <strong className="text-black">Ukuran {quickFitSize}</strong> (klik tombol di atas untuk langsung memilih).
                  </p>
                </div>
              )}
            </div>
          </div>
          <div className="mt-8 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => {
                addItem({
                  productId: product.id,
                  sku: product.sku,
                  name: product.name,
                  slug: product.slug,
                  size,
                  price: Number(product.price),
                  imageUrl: product.image_url,
                  qty: 1,
                });
                setAdded(true);
              }}
              className="w-full py-4 rounded-full bg-[#141414] hover:bg-neutral-800 text-[#F2C811] font-extrabold text-xs uppercase tracking-wider cursor-pointer"
            >
              + Tambah ke Keranjang ({size})
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  const url = typeof window !== 'undefined' ? window.location.href : '';
                  const text = encodeURIComponent(`Cek ${product.name} (${fmt(product.price)}) di PNP Urban Co.: ${url}`);
                  window.open(`https://wa.me/?text=${text}`, '_blank');
                }}
                className="flex-1 py-2.5 rounded-full border bg-white hover:bg-neutral-50 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" /> Bagikan ke WhatsApp
              </button>
              <button
                type="button"
                onClick={() => downloadIGStoryPoster(product)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#181818] text-[#F2C811] text-xs font-bold hover:bg-neutral-800 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Poster IG Story (9:16)
              </button>
              <button
                type="button"
                onClick={() => {
                  if (typeof window !== 'undefined') navigator.clipboard.writeText(window.location.href).catch(() => {});
                }}
                className="px-4 py-2.5 rounded-full border bg-white hover:bg-neutral-50 text-xs font-bold cursor-pointer"
              >
                Salin Link
              </button>
            </div>
            {added && (
              <Link href="/checkout" className="w-full py-3 rounded-full bg-[#FEF9DB] text-black text-center font-extrabold text-xs uppercase">
                Lanjut ke Checkout &amp; Pembayaran →
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-3xl bg-white border p-6 space-y-4">
          <h2 className="font-extrabold text-lg">Ulasan Pelanggan ({reviews.length})</h2>
          {!reviews.length ? (
            <p className="text-xs text-neutral-500">Belum ada ulasan. Jadilah yang pertama mengulas produk ini!</p>
          ) : (
            <div className="space-y-3">
              {reviews.map((r) => (
                <div key={r.id} className="p-4 rounded-2xl bg-neutral-50 border space-y-1">
                  <div className="flex justify-between items-center">
                    <p className="font-bold text-xs">{r.reviewer_name}</p>
                    <div className="flex text-amber-500">
                      {Array.from({ length: r.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={submitReview} className="lg:col-span-5 rounded-3xl bg-white border p-6 space-y-3 h-fit">
          <h3 className="font-extrabold text-base">Tulis Ulasanmu</h3>
          {revDone && <p className="text-xs text-emerald-700 font-bold">Terima kasih! Ulasanmu tersimpan di database.</p>}
          <input required placeholder="Nama Kamu" value={revName} onChange={(e) => setRevName(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border text-xs" />
          <div className="flex items-center gap-2 text-xs font-bold">
            <span>Rating:</span>
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" onClick={() => setRevRating(n)} className={`px-2.5 py-1 rounded-lg border cursor-pointer ${revRating === n ? 'bg-[#F2C811] text-black border-[#F2C811]' : 'bg-white'}`}>
                {n} ★
              </button>
            ))}
          </div>
          <textarea required rows={3} placeholder="Ceritakan pengalamanmu memakai produk ini..." value={revComment} onChange={(e) => setRevComment(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border text-xs" />
          <button type="submit" className="w-full py-2.5 rounded-full bg-[#141414] text-[#F2C811] text-xs font-extrabold uppercase cursor-pointer">
            Kirim Ulasan
          </button>
        </form>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="space-y-5">
          <h2 className="text-2xl font-black">Produk Lainnya yang Mungkin Kamu Suka</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((r) => (
              <Link key={r.id} href={`/products/${r.slug}`} className="group rounded-3xl bg-white border overflow-hidden hover:shadow-lg transition">
                <div className="aspect-[3/4] bg-neutral-100 overflow-hidden">
                  <img src={r.image_url} alt={r.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                </div>
                <div className="p-4">
                  <p className="text-[10px] font-bold uppercase text-neutral-400">{r.category}</p>
                  <p className="font-bold text-sm mt-0.5 truncate">{r.name}</p>
                  <p className="font-extrabold text-sm mt-1">{fmt(r.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Size Guide Modal */}
      {showSizeGuide && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setShowSizeGuide(false)}>
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-lg">Panduan Ukuran (cm)</h3>
              <button type="button" onClick={() => setShowSizeGuide(false)} className="p-1 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b bg-neutral-50 text-neutral-500 uppercase">
                  <th className="py-2 px-3">Size</th>
                  <th className="py-2 px-3">Lebar Dada</th>
                  <th className="py-2 px-3">Panjang</th>
                  <th className="py-2 px-3">Rekomendasi BB</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                <tr><td className="py-2 px-3 font-bold">S</td><td className="py-2 px-3">54 cm</td><td className="py-2 px-3">68 cm</td><td className="py-2 px-3">48–58 kg</td></tr>
                <tr><td className="py-2 px-3 font-bold">M</td><td className="py-2 px-3">56 cm</td><td className="py-2 px-3">70 cm</td><td className="py-2 px-3">58–68 kg</td></tr>
                <tr><td className="py-2 px-3 font-bold">L</td><td className="py-2 px-3">59 cm</td><td className="py-2 px-3">73 cm</td><td className="py-2 px-3">68–78 kg</td></tr>
                <tr><td className="py-2 px-3 font-bold">XL</td><td className="py-2 px-3">62 cm</td><td className="py-2 px-3">75 cm</td><td className="py-2 px-3">78–92 kg</td></tr>
              </tbody>
            </table>
            <p className="text-[11px] text-neutral-500">Toleransi jahitan ±1–2 cm. Garansi tukar size 7 hari jika kebesaran/kekecilan.</p>
          </div>
        </div>
      )}
    
      {recentProducts.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-black">Terakhir Kamu Lihat</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {recentProducts.map((rp) => (
              <Link key={rp.id} href={`/products/${rp.slug}`} className="group rounded-2xl bg-white border overflow-hidden hover:shadow-md transition">
                <div className="aspect-[3/4] bg-neutral-100 overflow-hidden">
                  <img src={rp.image_url} alt={rp.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                </div>
                <div className="p-3">
                  <p className="text-[10px] font-bold uppercase text-neutral-400">{rp.category}</p>
                  <p className="text-xs font-bold line-clamp-1 mt-0.5">{rp.name}</p>
                  <p className="text-xs font-extrabold mt-1">{fmt(rp.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Mobile App-Like Sticky Thumb Buy Bar */}
      <div id="mobile-sticky-buy" className="md:hidden fixed bottom-16 inset-x-0 z-30 bg-white/95 backdrop-blur border-t px-4 py-2.5 flex items-center justify-between gap-3 shadow-lg">
        <div className="min-w-0">
          <p className="text-[10px] font-bold text-neutral-500 uppercase truncate">Ukuran: {size}</p>
          <p className="text-sm font-black text-[#181818]">{fmt(product.price)}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (navigator.share) {
                navigator.share({ title: product.name, text: `${product.name} — PNP Urban Co.`, url: window.location.href }).catch(() => {});
              } else {
                navigator.clipboard?.writeText(window.location.href);
              }
            }}
            className="px-3 py-2.5 rounded-full border border-neutral-300 text-xs font-extrabold cursor-pointer"
          >
            Bagikan
          </button>
          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={() => {
              addItem({
                productId: product.id,
                sku: product.sku,
                name: product.name,
                slug: product.slug,
                size,
                price: Number(product.price),
                imageUrl: product.image_url,
                qty: 1,
              });
              setAdded(true);
            }}
            className="px-5 py-2.5 rounded-full bg-[#141414] text-[#F2C811] text-xs font-extrabold uppercase cursor-pointer disabled:opacity-40"
          >
            {product.stock > 0 ? '+ Keranjang' : 'Habis'}
          </button>
        </div>
      </div>
    </main>
  );
}
