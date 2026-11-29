'use client';
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, LayoutGrid, Heart, Truck, User } from 'lucide-react';
import { useWishlistStore } from '@/store/wishlistStore';

export default function MobileBottomNav() {
  const pathname = usePathname();
  const wishCount = useWishlistStore((s) => s.items.length);

  const items = [
    { href: '/', label: 'Beranda', icon: Home },
    { href: '/collections', label: 'Katalog', icon: LayoutGrid },
    { href: '/wishlist', label: 'Favorit', icon: Heart, badge: wishCount },
    { href: '/track', label: 'Lacak', icon: Truck },
    { href: '/account', label: 'Akun', icon: User },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-neutral-200 px-2 pb-[env(safe-area-inset-bottom)] print:hidden">
      <div className="grid grid-cols-5 h-16">
        {items.map((item) => {
          const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center justify-center gap-1 text-[10px] font-semibold transition ${
                active ? 'text-[#181818]' : 'text-neutral-400 hover:text-neutral-700'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.3]' : 'stroke-[1.8]'}`} />
                {item.badge && item.badge > 0 ? (
                  <span className="absolute -top-1.5 -right-2 bg-[#181818] text-[#F2C811] text-[9px] font-bold min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center">
                    {item.badge}
                  </span>
                ) : null}
              </div>
              <span>{item.label}</span>
              {active && <span className="w-1 h-1 rounded-full bg-[#F2C811] absolute bottom-1" />}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
