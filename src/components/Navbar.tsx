'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, User, Shield, Menu, X, Heart } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';

export default function Navbar() {
  const items = useCartStore((s) => s.items);
  const wishCount = useWishlistStore((s) => s.items.length);
  const [user, setUser] = useState<{ fullName: string; role: string } | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => setUser(d.user || null))
      .catch(() => {});
  }, []);

  const totalQty = items.reduce((a, b) => a + b.qty, 0);

  return (
    <>
      <div className="bg-[#141414] text-white text-[11px] font-semibold tracking-wider uppercase py-2 px-4 text-center print:hidden">
        <span className="text-[#F2C811]">S/S26 URBAN TRAIL</span> · GRATIS ONGKIR MIN. RP 400.000 · KODE PROMO: <span className="underline decoration-[#F2C811]">LINKED15</span> · LIFETIME WARRANTY
      </div>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-neutral-200 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="shrink-0">
            <img src="/images/logo-pp-urban-co.jpg" alt="P&P Urban Co." className="h-10 w-auto object-contain rounded" />
          </Link>

          <nav className="hidden md:flex items-center gap-5 text-xs font-bold uppercase tracking-wider text-neutral-700">
            <Link href="/collections" className="hover:text-black">Katalog</Link>
            <Link href="/lookbook" className="hover:text-black">Lookbook</Link>
            <Link href="/lifetime-warranty" className="hover:text-black">Warranty</Link>
            <Link href="/corporate" className="hover:text-black">B2B</Link>
            <Link href="/track" className="hover:text-black">Lacak</Link>
            <Link href="/about" className="hover:text-black">Tentang</Link>
            {user?.role === 'OWNER' && (
              <Link href="/owner" className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#141414] text-[#F2C811]">
                <Shield className="w-3.5 h-3.5" /> Owner Panel
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <Link href="/wishlist" aria-label="Produk Favorit" className="relative p-2 rounded-full hover:bg-neutral-100">
              <Heart className="w-4 h-4 text-neutral-700" />
              {wishCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-red-600 text-white text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center">
                  {wishCount}
                </span>
              )}
            </Link>
            <Link href={user ? '/account' : '/login'} className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-full hover:bg-neutral-100">
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">{user ? user.fullName.split(' ')[0] : 'Masuk'}</span>
            </Link>
            <Link href="/checkout" className="inline-flex items-center gap-2 bg-[#141414] text-white px-4 py-2 rounded-full text-xs font-bold">
              <ShoppingBag className="w-4 h-4 text-[#F2C811]" />
              <span className="hidden sm:inline">Cart</span>
              <span className="bg-[#F2C811] text-black px-1.5 py-0.5 rounded-full text-[10px] font-extrabold">{totalQty}</span>
            </Link>
            <button type="button" onClick={() => setOpen(!open)} className="md:hidden p-2 rounded-lg hover:bg-neutral-100 cursor-pointer">
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
        {open && (
          <div className="md:hidden border-t bg-white px-4 py-3 flex flex-col gap-2 text-xs font-bold uppercase">
            <Link href="/collections" onClick={() => setOpen(false)} className="py-1.5">Katalog</Link>
            <Link href="/lookbook" onClick={() => setOpen(false)} className="py-1.5">Lookbook</Link>
            <Link href="/wishlist" onClick={() => setOpen(false)} className="py-1.5">Produk Favorit ({wishCount})</Link>
            <Link href="/lifetime-warranty" onClick={() => setOpen(false)} className="py-1.5">Lifetime Warranty</Link>
            <Link href="/corporate" onClick={() => setOpen(false)} className="py-1.5">Corporate B2B</Link>
            <Link href="/track" onClick={() => setOpen(false)} className="py-1.5">Lacak Pesanan</Link>
            <Link href="/about" onClick={() => setOpen(false)} className="py-1.5">Tentang &amp; Size Chart</Link>
            <Link href="/owner" onClick={() => setOpen(false)} className="py-1.5 text-[#B45309]">Owner Panel</Link>
          </div>
        )}
      </header>
    </>
  );
}
