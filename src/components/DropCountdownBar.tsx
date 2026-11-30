'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Flame, ArrowRight } from 'lucide-react';

export default function DropCountdownBar() {
  const [timeLeft, setTimeLeft] = useState({ d: 2, h: 14, m: 38, s: 22 });

  useEffect(() => {
    const getRemaining = () => {
      const cycleMs = 3 * 24 * 60 * 60 * 1000; // rolling 72h seasonal drop window
      const now = Date.now();
      const rem = cycleMs - (now % cycleMs);
      const d = Math.floor(rem / (24 * 60 * 60 * 1000));
      const h = Math.floor((rem / (60 * 60 * 1000)) % 24);
      const m = Math.floor((rem / (60 * 1000)) % 60);
      const s = Math.floor((rem / 1000) % 60);
      return { d, h, m, s };
    };
    setTimeLeft(getRemaining());
    const id = setInterval(() => setTimeLeft(getRemaining()), 1000);
    return () => clearInterval(id);
  }, []);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <section className="bg-[#181818] text-white border-y border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-center md:text-left">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F2C811] text-black text-[10px] font-black uppercase tracking-wider shrink-0">
            <Flame className="w-3.5 h-3.5" /> S/S26 Limited Drop
          </span>
          <p className="text-xs sm:text-sm text-neutral-200 font-medium">
            Diskon <strong className="text-[#F2C811]">15%</strong> dengan kode{' '}
            <strong className="font-mono text-white underline decoration-[#F2C811]">LINKED15</strong> · Stok terbatas!
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-mono text-xs sm:text-sm font-black">
            {[
              { val: pad(timeLeft.d), lbl: 'HARI' },
              { val: pad(timeLeft.h), lbl: 'JAM' },
              { val: pad(timeLeft.m), lbl: 'MNT' },
              { val: pad(timeLeft.s), lbl: 'DTK' },
            ].map((t) => (
              <div key={t.lbl} className="bg-neutral-900 border border-neutral-700 rounded-lg px-2.5 py-1 text-center min-w-[46px]">
                <div className="text-[#F2C811] leading-none">{t.val}</div>
                <div className="text-[8px] text-neutral-400 tracking-wider mt-0.5">{t.lbl}</div>
              </div>
            ))}
          </div>
          <Link
            href="/collections"
            className="hidden sm:inline-flex items-center gap-1 px-4 py-2 rounded-full bg-white text-[#181818] hover:bg-[#F2C811] text-[11px] font-extrabold uppercase tracking-wider transition"
          >
            Belanja <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
