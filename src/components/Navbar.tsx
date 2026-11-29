'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag, User, Shield, Menu, X, Heart, Home } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';

const NAV_ITEMS = [
  { href: '/', label: 'Beranda' },
  { href: '/collections', label: 'Katalog' },
  { href: '/lookbook', label: 'Lookbook' },
  { href: '/lifetime-warranty', label: 'Lifetime Warranty' },
  { href: '/corporate', label: 'Corporate B2B' },
  { href: '/track', label: 'Lacak Pesanan' },
  { href: '/about', label: 'Tentang Kami' },
];

export default function Navbar() {
  const pathname = usePathname();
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
        <span className="text-[#F2C811]">S/S26 URBAN TRAIL</span> · GRATIS ONGKIR MIN. RP 400.000 · KODE PROMO:{' '}
        <span className="underline decoration-[#F2C811]">LINKED15</span> · LIFETIME WARRANTY
      </div>

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-neutral-200 print:hidden">
        {/* Baris 1: Logo + Wordmark Besar & Jelas di Tengah */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 grid grid-cols-3 items-center">
          {/* Kiri: Tombol Beranda & Menu Mobile */}
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setOpen(!open)} aria-label="Menu" className="md:hidden p-2 rounded-lg hover:bg-neutral-100 cursor-pointer">
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link
              href="/"
              className={`hidden md:inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-3.5 py-2 rounded-full transition ${
                pathname === '/' ? 'bg-[#FEF9DB] text-black border border-[#F2C811]' : 'text-neutral-600 hover:bg-neutral-100 hover:text-black'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>Beranda</span>
            </Link>
            {user?.role === 'OWNER' && (
              <Link
                href="/owner"
                className="hidden lg:inline-flex items-center gap-1 px-3 py-2 rounded-full bg-[#141414] text-[#F2C811] text-[11px] font-extrabold uppercase tracking-wider"
              >
                <Shield className="w-3.5 h-3.5" /> Owner Panel
              </Link>
            )}
          </div>

          {/* Tengah: Logo + Nama Brand Besar & Tegas */}
          <div className="flex justify-center">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <img
                src="/images/logo-pp-urban-co.jpg"
                alt="P&P Urban Co."
                className="h-11 sm:h-13 w-auto object-contain rounded"
              />
              <div className="hidden sm:block text-left leading-none">
                <p className="text-lg sm:text-xl font-black tracking-tight text-[#141414] group-hover:opacity-80 transition">
                  P&amp;P Urban Co.
                </p>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.22em] text-[#B45309] mt-0.5">
                  LINKED IN STYLE
                </p>
              </div>
            </Link>
          </div>

          {/* Kanan: Favorit, Akun, Keranjang */}
          <div className="flex items-center justify-end gap-1.5 sm:gap-2.5">
            <Link href="/wishlist" aria-label="Produk Favorit" className="relative p-2 rounded-full hover:bg-neutral-100">
              <Heart className="w-4 h-4 text-neutral-800" />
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
            <Link href="/checkout" className="inline-flex items-center gap-2 bg-[#141414] text-white px-3.5 sm:px-4 py-2 rounded-full text-xs font-bold">
              <ShoppingBag className="w-4 h-4 text-[#F2C811]" />
              <span className="hidden sm:inline">Cart</span>
              <span className="bg-[#F2C811] text-black px-1.5 py-0.5 rounded-full text-[10px] font-extrabold">{totalQty}</span>
            </Link>
          </div>
        </div>

        {/* Baris 2: Navigasi Utama Rata Tengah */}
        <nav className="hidden md:flex items-center justify-center gap-7 border-t border-neutral-100 bg-white py-3 px-4 text-[11px] font-extrabold uppercase tracking-widest text-neutral-600">
          {NAV_ITEMS.map((item) => {
            const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`pb-0.5 transition border-b-2 ${
                  active ? 'text-black border-[#F2C811]' : 'border-transparent hover:text-black hover:border-neutral-300'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          {user?.role === 'OWNER' && (
            <Link
              href="/owner"
              className={`lg:hidden pb-0.5 transition border-b-2 ${
                pathname.startsWith('/owner') ? 'text-black border-[#F2C811]' : 'text-[#B45309] border-transparent'
              }`}
            >
              Owner Panel
            </Link>
          )}
        </nav>

        {/* Menu Mobile */}
        {open && (
          <div className="md:hidden border-t bg-white px-4 py-3 flex flex-col gap-2 text-xs font-bold uppercase">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`py-2 px-3 rounded-xl ${pathname === item.href ? 'bg-[#FEF9DB] text-black' : 'text-neutral-700'}`}
              >
                {item.label}
              </Link>
            ))}
            <Link href="/wishlist" onClick={() => setOpen(false)} className="py-2 px-3 rounded-xl text-neutral-700">
              Produk Favorit ({wishCount})
            </Link>
            <Link href="/owner" onClick={() => setOpen(false)} className="py-2 px-3 rounded-xl bg-[#141414] text-[#F2C811]">
              Owner Panel
            </Link>
          </div>
        )}
      </header>
    </>
  );
}
