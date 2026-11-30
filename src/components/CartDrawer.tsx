'use client';
import React from 'react';
import Link from 'next/link';
import { X, ShoppingBag, Plus, Minus, Trash2, Truck, Sparkles, ArrowRight } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';

const FREE_SHIPPING_THRESHOLD = 400000;
const fmt = (n: number) => 'Rp ' + Math.round(Number(n)).toLocaleString('id-ID');

export default function CartDrawer() {
  const { items, isOpen, closeCart, updateQty, removeItem } = useCartStore();

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, i) => sum + Number(i.price) * i.qty, 0);
  const totalQty = items.reduce((sum, i) => sum + i.qty, 0);
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end print:hidden" role="dialog" aria-modal="true" aria-label="Keranjang Belanja">
      {/* Backdrop */}
      <div
        onClick={closeCart}
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px] transition-opacity"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between bg-[#181818] text-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-[#F2C811]" />
            <h2 className="font-bold text-sm tracking-wide uppercase">
              Keranjang Belanja <span className="text-[#F2C811]">({totalQty})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Tutup Keranjang"
            className="p-1.5 rounded-full hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress Bar */}
        <div className="px-5 py-3.5 bg-[#F8F7F4] border-b border-neutral-200">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <Truck className={`w-4 h-4 shrink-0 ${remaining === 0 ? 'text-emerald-600' : 'text-[#181818]'}`} />
            {remaining === 0 ? (
              <span className="text-emerald-700 font-bold">
                Selamat! Pesanan kamu memenuhi syarat Gratis Ongkir!
              </span>
            ) : (
              <span className="text-neutral-700">
                Tambah <strong className="text-[#181818]">{fmt(remaining)}</strong> lagi untuk{' '}
                <strong className="text-emerald-700">Gratis Ongkir</strong>
              </span>
            )}
          </div>
          <div className="mt-2 h-2 w-full rounded-full bg-neutral-200 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                remaining === 0 ? 'bg-emerald-500' : 'bg-[#181818]'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3.5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
              <div className="w-14 h-14 rounded-full bg-neutral-100 flex items-center justify-center">
                <ShoppingBag className="w-6 h-6 text-neutral-400" />
              </div>
              <p className="font-bold text-sm text-neutral-800">Keranjang kamu masih kosong</p>
              <p className="text-xs text-neutral-500 max-w-xs">
                Jelajahi koleksi urban outdoor atau coba Asisten Pilih Ukuran untuk rekomendasi 1 set outfit instan.
              </p>
              <div className="flex gap-2 pt-2">
                <Link
                  href="/collections"
                  onClick={closeCart}
                  className="px-4 py-2 rounded-full bg-[#181818] text-[#F2C811] text-xs font-bold"
                >
                  Lihat Katalog
                </Link>
                <Link
                  href="/outfit-builder"
                  onClick={closeCart}
                  className="px-4 py-2 rounded-full border border-neutral-300 text-xs font-bold hover:bg-neutral-50"
                >
                  Outfit Builder
                </Link>
              </div>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.productId}-${item.size}`}
                className="flex gap-3.5 p-3 rounded-2xl border border-neutral-200 bg-white hover:border-neutral-300 transition"
              >
                <Link href={`/products/${item.slug}`} onClick={closeCart} className="w-20 h-24 rounded-xl overflow-hidden bg-neutral-100 shrink-0">
                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                </Link>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={closeCart}
                        className="font-bold text-xs sm:text-sm text-[#181818] leading-snug line-clamp-2 hover:underline"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId, item.size)}
                        aria-label="Hapus item"
                        className="text-neutral-400 hover:text-red-600 p-1 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-neutral-100 text-[10px] font-bold text-neutral-600">
                      Ukuran: {item.size}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="font-extrabold text-xs sm:text-sm text-[#181818]">
                      {fmt(Number(item.price) * item.qty)}
                    </span>
                    <div className="inline-flex items-center gap-1 border border-neutral-200 rounded-full px-1 py-0.5">
                      <button
                        type="button"
                        disabled={item.qty <= 1}
                        onClick={() => updateQty(item.productId, item.size, -1)}
                        className="w-6 h-6 rounded-full hover:bg-neutral-100 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
                        aria-label="Kurangi"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center text-xs font-bold">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.productId, item.size, 1)}
                        className="w-6 h-6 rounded-full hover:bg-neutral-100 flex items-center justify-center cursor-pointer"
                        aria-label="Tambah"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-5 border-t border-neutral-200 bg-[#FAF9F6] space-y-3">
            <div className="flex items-center gap-2 text-[11px] bg-amber-50 border border-amber-200 text-amber-900 px-3 py-2 rounded-xl">
              <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>
                Gunakan kode <strong>LINKED15</strong> saat checkout untuk diskon 15%!
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-neutral-600">Subtotal ({totalQty} item)</span>
              <span className="text-lg font-black text-[#181818]">{fmt(subtotal)}</span>
            </div>
            <Link
              href="/checkout"
              onClick={closeCart}
              className="w-full py-3.5 rounded-2xl bg-[#181818] hover:bg-neutral-800 text-[#F2C811] text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition shadow-lg"
            >
              Lanjut ke Checkout <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
