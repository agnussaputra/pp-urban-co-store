'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag, User, Shield, Menu, X, Heart, Search } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import LiveSearchModal from '@/components/LiveSearchModal';

const NAV_LEFT = [
  { href: '/', label: 'Beranda' },
  { href: '/collections', label: 'Katalog' },
  { href: '/lookbook', label: 'Lookbook' },
  { href: '/gear-finder', label: 'Gear Finder' },
  { href: '/lifetime-warranty', label: 'Warranty' },
  { href: '/corporate', label: 'B2B' },
  { href: '/track', label: 'Lacak' },
];

export default function Navbar() {
  const pathname = usePathname();
  const items = useCartStore((s) => s.items);
  const openCart = useCartStore((s) => s.openCart);
  const wishCount = useWishlistStore((s) => s.items.length);
  const [user, setUser] = useState<{ fullName: string; role: string } | null>(null);
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [promoBar, setPromoBar] = useState('');

  useEffect(() => {
    try {
      const cachedPromo = sessionStorage.getItem('pp-promo-bar');
      if (cachedPromo !== null) setPromoBar(cachedPromo);
      else {
        fetch('/api/settings')
          .then((r) => r.json())
          .then((d) => {
            const val = d.settings?.promo_bar_text || '';
            setPromoBar(val);
            try { sessionStorage.setItem('pp-promo-bar', val); } catch {}
          })
          .catch(() => {});
      }
    } catch {}
  }, []);

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setUser(d.user || null))
      .catch(() => {});
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const totalQty = items.reduce((a, b) => a + b.qty, 0);

  return (
    <>
      <div className="bg-[#181818] text-neutral-300 text-[10px] font-medium tracking-[0.16em] uppercase py-2 px-3 text-center print:hidden">
        {promoBar ? (
          <span className="text-[#F2C811] font-semibold">{promoBar}</span>
        ) : (
          <>
            <span className="text-[#F2C811] font-semibold">S/S26 Urban Trail</span> · Gratis Ongkir Min. 400rb · Kode:{' '}
            <span className="text-white underline underline-offset-4 decoration-[#F2C811]">LINKED15</span>
          </>
        )}
      </div>

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200/80 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
          {/* Kiri: Menu Hamburger (HP/Tablet) / Navigasi (Desktop) */}
          <div className="flex items-center lg:flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-label="Menu"
              className="lg:hidden p-2 -ml-2 rounded-lg hover:bg-neutral-100 cursor-pointer"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <nav className="hidden lg:flex items-center gap-3 xl:gap-4 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-neutral-500">
              {NAV_LEFT.filter((i) => i.href !== '/track').map((item) => {
                const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`py-1.5 whitespace-nowrap transition border-b-[1.5px] ${
                      active ? 'text-[#181818] border-[#181818]' : 'border-transparent hover:text-[#181818]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Tengah: Logo Transparan + Wordmark Serif */}
          <div className="flex justify-center shrink-0">
            <Link href="/" className="inline-flex items-center gap-2 group">
              <img
                src="/images/logo-icon-transparent.png"
                alt="PNP"
                className="h-5 sm:h-7 w-auto object-contain shrink-0"
              />
              <span className="font-serif text-[17px] sm:text-[22px] font-semibold tracking-tight text-[#181818] whitespace-nowrap">
                PNP Urban Co.
              </span>
            </Link>
          </div>

          {/* Kanan: Lacak, Live Search, Owner, Favorit, Akun & Slide-Over Cart */}
          <div className="flex items-center justify-end lg:flex-1 gap-1 sm:gap-1.5 shrink-0">
            <Link
              href="/track"
              className={`hidden lg:inline-flex items-center py-1.5 px-2 text-[10.5px] font-semibold uppercase tracking-[0.08em] whitespace-nowrap transition border-b-[1.5px] mr-1 ${
                pathname.startsWith('/track')
                  ? 'text-[#181818] border-[#181818]'
                  : 'text-neutral-500 border-transparent hover:text-[#181818]'
              }`}
            >
              Lacak
            </Link>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Cari Produk"
              title="Cari Produk (Ctrl+K)"
              className="p-2 rounded-full hover:bg-neutral-100 transition cursor-pointer text-neutral-700"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>
            {user?.role === 'OWNER' && (
              <Link
                href="/owner"
                className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#181818] text-[#F2C811] text-[10px] font-bold uppercase tracking-wider whitespace-nowrap"
              >
                <Shield className="w-3 h-3" /> Owner
              </Link>
            )}
            <Link href="/wishlist" aria-label="Favorit" className="hidden md:flex relative p-2 rounded-full hover:bg-neutral-100 transition">
              <Heart className="w-[18px] h-[18px] text-neutral-700" />
              {wishCount > 0 && (
                <span className="absolute top-0.5 right-0.5 bg-[#181818] text-[#F2C811] text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {wishCount}
                </span>
              )}
            </Link>
            <Link href={user ? '/account' : '/login'} className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-700 hover:text-black px-2.5 py-2 rounded-full hover:bg-neutral-100 transition whitespace-nowrap">
              <User className="w-[18px] h-[18px]" />
              <span>{user ? user.fullName.split(' ')[0] : 'Masuk'}</span>
            </Link>
            <button
              type="button"
              onClick={openCart}
              aria-label="Buka Keranjang"
              className="inline-flex items-center gap-1.5 sm:gap-2 bg-[#181818] hover:bg-neutral-800 text-white px-3 sm:px-3.5 py-2 rounded-full text-xs font-semibold transition whitespace-nowrap cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#F2C811]" />
              <span className="hidden sm:inline">Cart</span>
              <span className="text-[#F2C811] font-bold text-[11px]">{totalQty}</span>
            </button>
          </div>
        </div>

        {/* Menu Mobile / Tablet */}
        {open && (
          <div className="lg:hidden border-t border-neutral-100 bg-white px-4 py-4 flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-wider">
            {NAV_LEFT.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`py-2.5 px-3 rounded-xl ${pathname === item.href ? 'bg-neutral-100 text-black font-bold' : 'text-neutral-600'}`}
              >
                {item.label}
              </Link>
            ))}
            <Link href="/style-scan" onClick={() => setOpen(false)} className="py-2.5 px-3 rounded-xl text-emerald-700 font-bold">AI Style Scanner (Kamera)</Link>
            <Link href="/outfit-builder" onClick={() => setOpen(false)} className="py-2.5 px-3 rounded-xl text-[#B45309] font-bold">
              Smart Outfit Builder
            </Link>
            <Link href="/about" onClick={() => setOpen(false)} className="py-2.5 px-3 rounded-xl text-neutral-600">
              Tentang &amp; Size Chart
            </Link>
            <Link href="/wishlist" onClick={() => setOpen(false)} className="py-2.5 px-3 rounded-xl text-neutral-600">
              Favorit ({wishCount})
            </Link>
            {user?.role === 'OWNER' && (
              <Link href="/owner" onClick={() => setOpen(false)} className="py-2.5 px-3 rounded-xl bg-[#181818] text-[#F2C811]">
                Owner Panel
              </Link>
            )}
          </div>
        )}
      </header>

      <LiveSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
