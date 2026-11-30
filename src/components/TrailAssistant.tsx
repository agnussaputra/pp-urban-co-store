'use client';
import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { MessageSquare, X, Send, Sparkles, MessageCircle } from 'lucide-react';
import { INITIAL_CATALOG } from '@/lib/catalog';

interface Msg {
  role: 'bot' | 'user';
  text: string;
  link?: { href: string; label: string };
}

const QUICK_PROMPTS = [
  'Rekomendasi jaket hujan',
  'Ada promo / gratis ongkir?',
  'Cara pilih ukuran',
  'Cara lacak pesanan',
  'Info Lifetime Warranty',
  'Order grosir / B2B',
];

const fmt = (n: number) => 'Rp ' + Math.round(n).toLocaleString('id-ID');

function replyToQuery(input: string): Msg {
  const q = input.toLowerCase();

  if (q.includes('promo') || q.includes('diskon') || q.includes('voucher') || q.includes('ongkir')) {
    return {
      role: 'bot',
      text: 'Promo aktif saat ini: gunakan kode LINKED15 (diskon 15%) atau WELCOME10 (diskon 10%) di halaman Checkout. Belanja minimal Rp 400.000 otomatis dapat Gratis Ongkir!',
      link: { href: '/collections', label: 'Belanja Sekarang →' },
    };
  }
  if (q.includes('ukur') || q.includes('size') || q.includes('tinggi') || q.includes('berat') || q.includes('fit')) {
    return {
      role: 'bot',
      text: 'Kamu bisa pakai Asisten Pilih Ukuran & Paket Outfit (/outfit-builder) — cukup geser tinggi badan, berat badan, dan gaya fit, sistem langsung rekomendasikan ukuran S–XL beserta 1 set outfit!',
      link: { href: '/outfit-builder', label: 'Buka Outfit Builder →' },
    };
  }
  if (q.includes('lacak') || q.includes('resi') || q.includes('status') || q.includes('invoice') || q.includes('pesanan')) {
    return {
      role: 'bot',
      text: 'Untuk cek status pembayaran, nomor resi, atau cetak Invoice resmi, masukkan nomor pesananmu (contoh: PP-20261128-xxxx) di halaman Lacak Pesanan.',
      link: { href: '/track', label: 'Lacak Pesanan →' },
    };
  }
  if (q.includes('garansi') || q.includes('warranty') || q.includes('rusak') || q.includes('jahit')) {
    return {
      role: 'bot',
      text: 'Semua produk Outerwear & Bags P&P Urban Co. dilindungi Lifetime Warranty (gratis reparasi jahitan/ritsleting 14–21 hari kerja, atau voucher kompensasi 35% jika tidak dapat diperbaiki).',
      link: { href: '/lifetime-warranty', label: 'Ajukan Klaim Garansi →' },
    };
  }
  if (q.includes('b2b') || q.includes('grosir') || q.includes('korporat') || q.includes('seragam') || q.includes('bordir')) {
    return {
      role: 'bot',
      text: 'Untuk pengadaan perusahaan/komunitas (MOQ mulai 24 pcs + bordir logo custom), diskon otomatis 10%–25% bisa langsung dihitung di halaman Corporate B2B.',
      link: { href: '/corporate', label: 'Hitung Harga B2B →' },
    };
  }
  if (q.includes('jaket') || q.includes('hujan') || q.includes('parka') || q.includes('anorak') || q.includes('fleece') || q.includes('outer')) {
    const p = INITIAL_CATALOG[0];
    return {
      role: 'bot',
      text: `Best seller tahan hujan kami adalah ${p.name} (${fmt(p.price)}, Waterproof 10.000mm). Kami juga punya Yukon Windbreaker, Bromo Anorak, dan Merbabu Thermal Fleece!`,
      link: { href: `/products/${p.slug}`, label: `Lihat ${p.name} →` },
    };
  }
  if (q.includes('tas') || q.includes('ransel') || q.includes('sling') || q.includes('tote') || q.includes('bag')) {
    const p = INITIAL_CATALOG.find((x) => x.category === 'Bags') || INITIAL_CATALOG[4];
    return {
      role: 'bot',
      text: `Untuk tas harian & komuter, rekomendasi utama kami ${p.name} (${fmt(p.price)}, Cordura 1000D, muat laptop 16") serta Gede Convertible Tote-Pack 18L.`,
      link: { href: '/collections?cat=Bags', label: 'Lihat Semua Tas →' },
    };
  }

  return {
    role: 'bot',
    text: 'Terima kasih sudah menghubungi P&P Urban Co.! Kamu bisa tanya seputar rekomendasi jaket/tas, ukuran S–XL, kode promo LINKED15, lacak resi, Lifetime Warranty, atau klik tombol WhatsApp di bawah untuk langsung chat dengan Admin.',
    link: { href: '/collections', label: 'Jelajahi Katalog →' },
  };
}

export default function TrailAssistant() {
  const [open, setOpen] = useState(false);
  const [waAdmin, setWaAdmin] = useState('6281234567890');
  const [input, setInput] = useState('');
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: 'bot',
      text: 'Halo! Saya P&P Trail Assistant. Mau cari jaket tahan hujan, cek ukuran, kode promo LINKED15, atau lacak pesanan?',
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.settings?.whatsapp_admin) setWaAdmin(d.settings.whatsapp_admin.replace(/\D/g, ''));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [msgs, open]);

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const botReply = replyToQuery(trimmed);
    setMsgs((prev) => [...prev, { role: 'user', text: trimmed }, botReply]);
    setInput('');
  };

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-40 print:hidden">
      {open && (
        <div className="mb-3 w-[330px] sm:w-[360px] rounded-3xl bg-white border border-neutral-200 shadow-2xl overflow-hidden flex flex-col max-h-[72vh]">
          {/* Header */}
          <div className="px-4 py-3.5 bg-[#181818] text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#F2C811] text-black flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-extrabold leading-tight">P&amp;P Trail Assistant</p>
                <p className="text-[10px] text-emerald-400 font-semibold">● Online 24 Jam</p>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Tutup Chat" className="p-1 rounded-full hover:bg-white/10 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-[#FAF9F6]">
            {msgs.map((m, idx) => (
              <div key={idx} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#181818] text-white rounded-br-sm'
                      : 'bg-white border border-neutral-200 text-neutral-800 rounded-bl-sm'
                  }`}
                >
                  <p>{m.text}</p>
                  {m.link && (
                    <Link
                      href={m.link.href}
                      onClick={() => setOpen(false)}
                      className="inline-block mt-2 px-3 py-1 rounded-full bg-[#181818] text-[#F2C811] text-[11px] font-bold"
                    >
                      {m.link.label}
                    </Link>
                  )}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>

          {/* Quick Chips */}
          <div className="px-3 py-2 border-t border-neutral-100 bg-white flex gap-1.5 overflow-x-auto">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => send(qp)}
                className="px-2.5 py-1 rounded-full border border-neutral-200 bg-neutral-50 hover:bg-[#181818] hover:text-[#F2C811] text-[10px] font-bold whitespace-nowrap cursor-pointer transition"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Input + WA Escalation */}
          <div className="p-2.5 border-t border-neutral-200 bg-white space-y-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex items-center gap-1.5"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Tanya produk, ukuran, promo..."
                className="flex-1 px-3 py-2 rounded-xl border text-xs outline-none focus:border-black"
              />
              <button
                type="submit"
                aria-label="Kirim"
                className="p-2 rounded-xl bg-[#181818] text-[#F2C811] hover:bg-neutral-800 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
            <a
              href={`https://wa.me/${waAdmin}?text=${encodeURIComponent('Halo Admin P&P Urban Co., saya ingin bertanya tentang produk.')}`}
              target="_blank"
              rel="noreferrer"
              className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center justify-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" /> Hubungi Admin Langsung via WhatsApp
            </a>
          </div>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Buka P&P Trail Assistant"
        className="flex items-center gap-2 px-4 py-3 rounded-full bg-[#181818] hover:bg-neutral-800 text-[#F2C811] shadow-2xl border border-[#F2C811]/40 text-xs font-extrabold cursor-pointer transition hover:scale-105"
      >
        {open ? <X className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
        <span className="hidden sm:inline">{open ? 'Tutup' : 'Tanya Asisten'}</span>
      </button>
    </div>
  );
}
