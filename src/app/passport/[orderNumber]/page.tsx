'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ShieldCheck, Award, Share2, CheckCircle2, Droplets, Wind, Sparkles, ArrowLeft } from 'lucide-react';

interface PassportOrder {
  order_number: string;
  customer_name: string;
  payment_status: string;
  order_status: string;
  created_at: string;
  items_json?: Array<{ name: string; sku?: string; size: string; qty: number; price: number }>;
}

export default function DigitalPassportPage() {
  const params = useParams();
  const orderNumber = String(params?.orderNumber || '');
  const [order, setOrder] = useState<PassportOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [shared, setShared] = useState(false);

  useEffect(() => {
    if (!orderNumber) return;
    fetch(`/api/orders?orderNumber=${encodeURIComponent(orderNumber)}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (d.orders?.length) setOrder(d.orders[0]);
      })
      .finally(() => setLoading(false));
  }, [orderNumber]);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Digital Product Passport — ${orderNumber}`,
          text: `Sertifikat Keaslian & Lifetime Warranty Resmi PNP Urban Co. (${orderNumber})`,
          url,
        });
        return;
      } catch {}
    }
    navigator.clipboard?.writeText(url);
    setShared(true);
    setTimeout(() => setShared(false), 2500);
  };

  if (loading) {
    return <main className="max-w-xl mx-auto px-4 py-20 text-center text-sm text-neutral-500">Memverifikasi Paspor Produk Digital...</main>;
  }

  if (!order) {
    return (
      <main className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <p className="text-lg font-extrabold">Paspor Produk Tidak Ditemukan</p>
        <p className="text-xs text-neutral-500">Nomor pesanan {orderNumber} tidak terdaftar di database autentikasi PNP Urban Co.</p>
        <Link href="/track" className="inline-block px-5 py-2.5 rounded-full bg-[#141414] text-[#F2C811] text-xs font-extrabold">
          Kembali ke Pelacakan
        </Link>
      </main>
    );
  }

  const isVerifiedPaid = order.payment_status === 'paid' || order.order_status === 'delivered' || order.order_status === 'shipped';
  const serialCode = `PNP-DPP-${order.order_number.replace(/[^A-Z0-9]/gi, '').slice(-8)}-AUTH`;
  const items = Array.isArray(order.items_json) ? order.items_json : [];

  return (
    <main className="max-w-xl mx-auto px-4 py-10 space-y-5">
      <Link href={`/track?order=${encodeURIComponent(order.order_number)}`} className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-600 hover:text-black">
        <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Lacak Pesanan
      </Link>

      <div className="rounded-3xl overflow-hidden border shadow-lg bg-white">
        {/* Luxury Dark Passport Header */}
        <div className="bg-[#141414] text-white p-6 sm:p-8 space-y-4 relative">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F2C811]/15 text-[#F2C811] text-[10px] font-extrabold uppercase tracking-widest">
              <ShieldCheck className="w-3.5 h-3.5" /> Digital Product Passport
            </span>
            <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase ${isVerifiedPaid ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>
              {isVerifiedPaid ? '● Garansi Aktif' : 'Menunggu Pembayaran'}
            </span>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-400">PNP Urban Co. · Linked In Style</p>
            <h1 className="text-2xl font-black mt-1">Sertifikat Keaslian Resmi</h1>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <p className="text-[10px] text-neutral-400 uppercase">Kode Serial Autentikasi</p>
              <p className="font-mono font-bold text-[#F2C811] mt-0.5">{serialCode}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-neutral-400 uppercase">Pemilik Terdaftar</p>
              <p className="font-bold mt-0.5">{order.customer_name}</p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="space-y-2.5">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-600" /> Item Terverifikasi ({items.length})
            </h2>
            <div className="space-y-2">
              {items.map((it, i) => (
                <div key={i} className="p-3 rounded-xl bg-neutral-50 border flex items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-extrabold">{it.name}</p>
                    <p className="text-[11px] text-neutral-500">Ukuran {it.size} · Qty {it.qty}</p>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                </div>
              ))}
            </div>
          </div>

          {/* Care Guide */}
          <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
            <div className="p-3 rounded-xl bg-neutral-50 border space-y-1">
              <Droplets className="w-4 h-4 mx-auto text-sky-600" />
              <p className="font-bold">Cuci Dingin</p>
              <p className="text-[10px] text-neutral-500">Hindari pemutih</p>
            </div>
            <div className="p-3 rounded-xl bg-neutral-50 border space-y-1">
              <Wind className="w-4 h-4 mx-auto text-emerald-600" />
              <p className="font-bold">Jemur Teduh</p>
              <p className="text-[10px] text-neutral-500">Jaga lapisan DWR</p>
            </div>
            <div className="p-3 rounded-xl bg-neutral-50 border space-y-1">
              <Sparkles className="w-4 h-4 mx-auto text-amber-600" />
              <p className="font-bold">Reparasi Gratis</p>
              <p className="text-[10px] text-neutral-500">Lifetime Warranty</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <Link
              href={`/lifetime-warranty?order=${encodeURIComponent(order.order_number)}`}
              className="flex-1 py-3 px-4 rounded-full bg-[#141414] text-[#F2C811] text-xs font-extrabold uppercase text-center"
            >
              Ajukan Klaim Garansi →
            </Link>
            <button
              type="button"
              onClick={handleShare}
              className="py-3 px-4 rounded-full border border-neutral-300 bg-white hover:bg-neutral-50 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" /> {shared ? 'Link Disalin!' : 'Bagikan'}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
