'use client';
import React, { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function InstallAppBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (sessionStorage.getItem('pnp_pwa_dismissed') === '1') {
      setDismissed(true);
      return;
    }
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!deferredPrompt || dismissed) return null;

  const install = async () => {
    await deferredPrompt.prompt();
    const res = await deferredPrompt.userChoice;
    if (res.outcome === 'accepted') setDeferredPrompt(null);
  };

  const close = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem('pnp_pwa_dismissed', '1');
    } catch {}
  };

  return (
    <div className="md:hidden fixed top-16 inset-x-3 z-40 rounded-2xl bg-[#141414] text-white border border-[#F2C811]/40 shadow-xl px-3.5 py-2.5 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-8 h-8 rounded-xl bg-[#F2C811] text-[#141414] flex items-center justify-center shrink-0 font-black text-xs">
          P&amp;P
        </div>
        <div className="min-w-0">
          <p className="text-xs font-extrabold truncate">Pasang Aplikasi PNP Urban Co.</p>
          <p className="text-[10px] text-neutral-300 truncate">Akses cepat &amp; lacak pesanan langsung dari layar utama</p>
        </div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={install}
          className="px-3 py-1.5 rounded-full bg-[#F2C811] text-[#141414] text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
        >
          <Download className="w-3 h-3" /> Pasang
        </button>
        <button type="button" onClick={close} aria-label="Tutup" className="p-1 text-neutral-400 hover:text-white cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
