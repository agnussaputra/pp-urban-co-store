'use client';
import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useCartStore } from '@/store/cartStore';

interface Product {
  id: string; sku: string; name: string; slug: string; category: string; badge: string;
  price: number; compare_at_price?: number; description: string; specs_json: string[];
  sizes_json: string[]; image_url: string; stock: number;
}
const fmt = (n: number) => 'Rp ' + Math.round(Number(n)).toLocaleString('id-ID');

export default function ProductDetailPage() {
  const params = useParams();
  const slug = String(params.slug || '');
  const [product, setProduct] = useState<Product | null>(null);
  const [size, setSize] = useState('L');
  const [added, setAdded] = useState(false);
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((d) => {
        const found = (d.products || []).find((p: Product) => p.slug === slug);
        if (found) {
          setProduct(found);
          setSize(found.sizes_json?.[0] || 'L');
        }
      });
  }, [slug]);

  if (!product) return <div className="max-w-5xl mx-auto px-4 py-20 text-center text-sm text-neutral-500">Memuat detail produk...</div>;

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link href="/collections" className="text-xs font-bold text-neutral-500 hover:text-black">← Kembali ke Katalog</Link>
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-10 bg-white rounded-3xl border p-6 sm:p-8">
        <img src={product.image_url} alt={product.name} className="w-full aspect-[3/4] object-cover rounded-2xl bg-neutral-100" />
        <div className="flex flex-col justify-between">
          <div>
            <span className="px-3 py-1 rounded-full bg-[#FEF9DB] text-[#92400E] text-xs font-bold">{product.category} · {product.badge}</span>
            <h1 className="text-3xl font-extrabold mt-3">{product.name}</h1>
            <p className="text-xs font-mono text-neutral-500 mt-1">SKU: {product.sku} · Stok tersedia: {product.stock} unit</p>
            <div className="flex items-baseline gap-3 mt-4">
              <span className="text-2xl font-black">{fmt(product.price)}</span>
              {product.compare_at_price && <span className="text-sm text-neutral-400 line-through">{fmt(product.compare_at_price)}</span>}
            </div>
            <p className="text-sm text-neutral-600 mt-4 leading-relaxed">{product.description}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {(product.specs_json || []).map((s) => (
                <span key={s} className="px-3 py-1 rounded-lg bg-neutral-100 text-xs font-semibold">{s}</span>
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
                addItem({ productId: product.id, sku: product.sku, name: product.name, slug: product.slug, size, price: Number(product.price), imageUrl: product.image_url, qty: 1 });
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
    </main>
  );
}
