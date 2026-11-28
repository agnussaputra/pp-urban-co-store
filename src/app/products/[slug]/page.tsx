'use client';
import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Star } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';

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
  const [product, setProduct] = useState<Product | null>(null);
  const [size, setSize] = useState('L');
  const [added, setAdded] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [revName, setRevName] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revDone, setRevDone] = useState(false);
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((d) => {
        const found = (d.products || []).find((p: Product) => p.slug === slug);
        if (found) {
          setProduct(found);
          setSize(found.sizes_json?.[0] || 'L');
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

  const avgRating = reviews.length ? (reviews.reduce((a, b) => a + b.rating, 0) / reviews.length).toFixed(1) : '5.0';

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <Link href="/collections" className="text-xs font-bold text-neutral-500 hover:text-black">
        ← Kembali ke Katalog
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 bg-white rounded-3xl border p-6 sm:p-8">
        <img src={product.image_url} alt={product.name} className="w-full aspect-[3/4] object-cover rounded-2xl bg-neutral-100" />
        <div className="flex flex-col justify-between">
          <div>
            <span className="px-3 py-1 rounded-full bg-[#FEF9DB] text-[#92400E] text-xs font-bold">
              {product.category} · {product.badge}
            </span>
            <h1 className="text-3xl font-extrabold mt-3">{product.name}</h1>
            <div className="flex items-center gap-2 mt-2 text-xs">
              <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" /> {avgRating}
              </span>
              <span className="text-neutral-400">({reviews.length} ulasan)</span>
              <span className="text-neutral-300">|</span>
              <span className="font-mono text-neutral-500">SKU: {product.sku} · Stok {product.stock}</span>
            </div>
            <div className="flex items-baseline gap-3 mt-4">
              <span className="text-2xl font-black">{fmt(product.price)}</span>
              {product.compare_at_price && <span className="text-sm text-neutral-400 line-through">{fmt(product.compare_at_price)}</span>}
            </div>
            <p className="text-sm text-neutral-600 mt-4 leading-relaxed">{product.description}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {(product.specs_json || []).map((s) => (
                <span key={s} className="px-3 py-1 rounded-lg bg-neutral-100 text-xs font-semibold">
                  {s}
                </span>
              ))}
            </div>
            <div className="mt-6">
              <p className="text-xs font-bold uppercase mb-2">Pilih Ukuran:</p>
              <div className="flex gap-2">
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
    </main>
  );
}
