'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ShoppingBag,
  Sparkles,
  Camera,
  PackageSearch,
  ShieldCheck,
  Building2,
  MessageCircle,
  Copy,
  Check,
  ArrowUpRight,
} from 'lucide-react';

export default function BioLinkPage() {
  const [waAdmin, setWaAdmin] = useState('6281234567890');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.settings?.whatsapp_admin) setWaAdmin(d.settings.whatsapp_admin.replace(/\D/g, ''));
      })
      .catch(() => {});
  }, []);

  const copyPromo = () => {
    navigator.clipboard.writeText('LINKED15');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const links = [
    {
      href: '/collections',
      title: 'Katalog Resmi S/S26 (16 Produk)',
      subtitle: 'Outerwear 10K, Tas Cordura, Apparel & Gear',
      icon: <ShoppingBag className="w-5 h-5" />,
      highlight: true,
    },
    {
      href: '/outfit-builder',
      title: 'Asisten Pilih Ukuran & Paket Outfit',
      subtitle: 'Hitung ukuran S–XL & 1 set outfit otomatis',
      icon: <Sparkles className="w-5 h-5" />,
    },
    {
      href: '/lookbook',
      title: 'Editorial Lookbook — Shop The Look',
      subtitle: 'Inspirasi gaya urban outdoor + klik beli instan',
      icon: <Camera className="w-5 h-5" />,
    },
    {
      href: '/track',
      title: 'Lacak Pesanan & Cetak Invoice',
      subtitle: 'Cek status pembayaran, resi & faktur resmi',
      icon: <PackageSearch className="w-5 h-5" />,
    },
    {
      href: '/lifetime-warranty',
      title: 'Klaim Lifetime Warranty',
      subtitle: 'Garansi reparasi jahitan & ritsleting seumur hidup',
      icon: <ShieldCheck className="w-5 h-5" />,
    },
    {
      href: '/corporate',
      title: 'Corporate / B2B Custom Order',
      subtitle: 'Seragam komunitas & perusahaan (MOQ 24 pcs)',
      icon: <Building2 className="w-5 h-5" />,
    },
  ];

  return (
    <main className="min-h-screen bg-[#121212] text-white py-12 px-4">
      <div className="max-w-md mx-auto space-y-6">
        {/* Brand Identity Card */}
        <div className="text-center space-y-3">
          <div className="w-20 h-20 rounded-full bg-white mx-auto p-3 flex items-center justify-center shadow-2xl ring-4 ring-[#F2C811]/30">
            <img src="/images/logo-icon-transparent.png" alt="P&P Urban Co." className="w-full h-full object-contain" />
          </div>
          <div>
            <h1 className="font-serif text-3xl font-semibold tracking-tight">P&amp;P Urban Co.</h1>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#F2C811] mt-1">
              LINKED IN STYLE · URBAN OUTDOOR
            </p>
            <p className="text-xs text-neutral-400 mt-2 max-w-xs mx-auto leading-relaxed">
              Outerwear waterproof 10K, tas modular Cordura 1000D &amp; perlengkapan komuter bergaransi seumur hidup.
            </p>
          </div>
        </div>

        {/* Promo Code Pill */}
        <div className="rounded-2xl bg-gradient-to-r from-[#242424] to-[#1a1a1a] border border-[#F2C811]/40 p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#F2C811]">Voucher Khusus Follower IG</p>
            <p className="text-xs text-neutral-200 mt-0.5">
              Diskon <strong>15%</strong> pakai kode <strong className="font-mono text-white">LINKED15</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={copyPromo}
            className="px-3.5 py-2 rounded-xl bg-[#F2C811] text-black text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Disalin!' : 'Salin'}
          </button>
        </div>

        {/* Action Links */}
        <div className="space-y-3">
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`group flex items-center gap-4 p-4 rounded-2xl border transition ${
                item.highlight
                  ? 'bg-[#F2C811] text-black border-[#F2C811] hover:bg-amber-300 shadow-lg'
                  : 'bg-[#1B1B1B] text-white border-neutral-800 hover:border-[#F2C811]/60 hover:bg-[#222222]'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  item.highlight ? 'bg-black text-[#F2C811]' : 'bg-white/10 text-[#F2C811]'
                }`}
              >
                {item.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-extrabold text-sm leading-tight">{item.title}</p>
                <p className={`text-[11px] mt-0.5 ${item.highlight ? 'text-neutral-800' : 'text-neutral-400'}`}>
                  {item.subtitle}
                </p>
              </div>
              <ArrowUpRight className={`w-4 h-4 shrink-0 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${item.highlight ? 'text-black' : 'text-neutral-500'}`} />
            </Link>
          ))}

          <a
            href={`https://wa.me/${waAdmin}?text=${encodeURIComponent('Halo Admin P&P Urban Co., saya dari Instagram ingin tanya produk!')}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-4 p-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white transition shadow-lg"
          >
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="font-extrabold text-sm">Chat Admin via WhatsApp</p>
              <p className="text-[11px] text-emerald-100 mt-0.5">Konsultasi ukuran, stok &amp; pengiriman cepat</p>
            </div>
            <ArrowUpRight className="w-4 h-4 shrink-0" />
          </a>
        </div>

        <p className="text-center text-[11px] text-neutral-500 pt-2">
          © 2026 P&amp;P Urban Co. · Depok, Indonesia
        </p>
      </div>
    </main>
  );
}
