'use client';
import React, { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';

export default function WhatsAppFloat() {
  const [wa, setWa] = useState('6281234567890');

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.settings?.whatsapp_admin) setWa(d.settings.whatsapp_admin.replace(/\D/g, ''));
      })
      .catch(() => {});
  }, []);

  const text = encodeURIComponent('Halo Admin PNP Urban Co., saya ingin tanya mengenai produk / pesanan.');

  return (
    <a
      href={`https://wa.me/${wa}?text=${text}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat WhatsApp Admin"
      className="fixed bottom-20 md:bottom-5 left-4 sm:left-5 z-40 inline-flex items-center gap-2 px-3.5 sm:px-4 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-lg transition print:hidden"
    >
      <MessageCircle className="w-4 h-4" />
      <span className="hidden sm:inline">Chat Admin WA</span>
    </a>
  );
}
