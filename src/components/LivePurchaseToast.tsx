'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { X, ShoppingBag } from 'lucide-react';

interface ActivityItem {
  buyer: string;
  productName: string;
  slug: string;
  imageUrl: string;
  createdAt: string;
}

function relativeTime(iso: string): string {
  const diffMin = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const hrs = Math.floor(diffMin / 60);
  if (hrs < 24) return `${hrs} jam lalu`;
  const days = Math.floor(hrs / 24);
  return `${days} hari lalu`;
}

export default function LivePurchaseToast() {
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.location.pathname.startsWith('/owner') || window.location.pathname.startsWith('/checkout')) return;
    if (sessionStorage.getItem('pnp_toast_dismissed') === '1') {
      setDismissed(true);
      return;
    }

    fetch('/api/activity/recent')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.activities?.length) setItems(d.activities);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!items.length || dismissed) return;
    const showTimer = setTimeout(() => setVisible(true), 4500);
    const cycleTimer = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIdx((prev) => (prev + 1) % items.length);
        setVisible(true);
      }, 600);
    }, 11000);
    return () => {
      clearTimeout(showTimer);
      clearInterval(cycleTimer);
    };
  }, [items, dismissed]);

  if (dismissed || !items.length || !visible) return null;
  const cur = items[idx];

  const handleClose = () => {
    setDismissed(true);
    setVisible(false);
    try {
      sessionStorage.setItem('pnp_toast_dismissed', '1');
    } catch {}
  };

  return (
    <div className="fixed bottom-20 md:bottom-5 left-4 z-40 max-w-[290px] bg-white/95 backdrop-blur border border-neutral-200 rounded-2xl shadow-lg p-3 flex items-center gap-3 animate-fade-in">
      <Link href={`/products/${cur.slug}`} className="w-12 h-12 rounded-xl overflow-hidden bg-neutral-100 shrink-0 border">
        <img src={cur.imageUrl} alt={cur.productName} className="w-full h-full object-cover" />
      </Link>
      <div className="min-w-0 flex-1 text-[11px] leading-snug">
        <p className="text-neutral-500 flex items-center gap-1 font-semibold">
          <ShoppingBag className="w-3 h-3 text-emerald-600 shrink-0" />
          <span className="truncate">{cur.buyer} baru saja memesan</span>
        </p>
        <Link href={`/products/${cur.slug}`} className="font-extrabold text-[#181818] hover:underline line-clamp-1 mt-0.5 block">
          {cur.productName}
        </Link>
        <p className="text-[10px] text-neutral-400 mt-0.5">{relativeTime(cur.createdAt)}</p>
      </div>
      <button
        type="button"
        onClick={handleClose}
        aria-label="Tutup notifikasi"
        className="p-1 text-neutral-400 hover:text-black cursor-pointer self-start"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
