'use client';
import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { MessageSquare, X, Send, Sparkles, MessageCircle, Loader2, Mic, MicOff } from 'lucide-react';

interface SuggestedProduct {
  name: string;
  slug: string;
  price: number;
  category: string;
  image_url: string;
}

interface Msg {
  role: 'bot' | 'user';
  text: string;
  products?: SuggestedProduct[];
}

const QUICK_PROMPTS = [
  'Jaket hujan budget 400rb?',
  'Tinggi 172cm 68kg pakai ukuran apa?',
  'Ada promo / gratis ongkir?',
  'Tas laptop tahan air',
];

const fmt = (n: number) => 'Rp ' + Math.round(Number(n)).toLocaleString('id-ID');

export default function TrailAssistant() {
  const [open, setOpen] = useState(false);
  const [waAdmin, setWaAdmin] = useState('6281234567890');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);

  const toggleVoice = () => {
    const w = window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      alert('Browser ini belum mendukung input suara. Gunakan Chrome di HP Android atau Desktop.');
      return;
    }
    const rec = new SR() as {
      lang: string;
      interimResults: boolean;
      start: () => void;
      onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      onend: () => void;
    };
    rec.lang = 'id-ID';
    rec.interimResults = false;
    setListening(true);
    rec.onresult = (e) => {
      const spoken = e.results?.[0]?.[0]?.transcript || '';
      if (spoken) {
        setInput(spoken);
        send(spoken);
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };
  const [aiMode, setAiMode] = useState<'groq' | 'gemini' | 'smart-fallback' | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: 'bot',
      text: 'Halo! Saya PNP Trail Assistant. Tanyakan apa saja bebas—misalnya rekomendasi jaket sesuai budget, saran ukuran dari tinggi & berat badanmu, atau info promo & ongkir!',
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
  }, [msgs, open, loading]);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const historyPayload = msgs.slice(-6).map((m) => ({ role: m.role, text: m.text }));
    setMsgs((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, history: historyPayload }),
      });
      const data = await res.json();
      if (data.mode) setAiMode(data.mode);
      setMsgs((prev) => [
        ...prev,
        {
          role: 'bot',
          text: data.reply || 'Maaf, coba tanyakan sekali lagi ya.',
          products: Array.isArray(data.suggestedProducts) ? data.suggestedProducts : [],
        },
      ]);
    } catch {
      setMsgs((prev) => [
        ...prev,
        { role: 'bot', text: 'Koneksi sedang terganggu. Coba lagi sebentar atau hubungi Admin via WhatsApp di bawah.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-40 print:hidden">
      {open && (
        <div className="mb-3 w-[335px] sm:w-[375px] rounded-3xl bg-white border border-neutral-200 shadow-2xl overflow-hidden flex flex-col max-h-[76vh]">
          {/* Header */}
          <div className="px-4 py-3.5 bg-[#181818] text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#F2C811] text-black flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-extrabold leading-tight">PNP Trail AI Assistant</p>
                <p className="text-[10px] text-emerald-400 font-semibold">
                  ● {aiMode === 'groq' || aiMode === 'gemini' ? 'Powered by Live AI' : 'Online 24 Jam'}
                </p>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Tutup Chat" className="p-1 rounded-full hover:bg-white/10 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#FAF9F6]">
            {msgs.map((m, idx) => (
              <div key={idx} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[88%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-line ${
                    m.role === 'user'
                      ? 'bg-[#181818] text-white rounded-br-sm'
                      : 'bg-white border border-neutral-200 text-neutral-800 rounded-bl-sm'
                  }`}
                >
                  <p>{m.text}</p>
                </div>

                {/* Clickable Product Recommendation Cards */}
                {m.products && m.products.length > 0 && (
                  <div className="mt-2 w-[88%] space-y-1.5">
                    {m.products.map((p) => (
                      <Link
                        key={p.slug}
                        href={`/products/${p.slug}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 p-2 rounded-xl bg-white border border-neutral-200 hover:border-black transition shadow-2xs"
                      >
                        <img src={p.image_url} alt={p.name} className="w-11 h-12 rounded-lg object-cover bg-neutral-100 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] font-bold text-[#181818] truncate">{p.name}</p>
                          <p className="text-[11px] font-extrabold text-emerald-700">{fmt(p.price)}</p>
                        </div>
                        <span className="text-[10px] font-extrabold px-2 py-1 rounded-lg bg-[#181818] text-[#F2C811] shrink-0">
                          Lihat
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-start">
                <div className="px-3.5 py-2.5 rounded-2xl bg-white border border-neutral-200 text-xs text-neutral-500 inline-flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#181818]" /> Sedang berpikir...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Clean Wrapped Quick Chips (no ugly horizontal scrollbar on Windows) */}
          <div className="px-3 py-2 border-t border-neutral-100 bg-white flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                disabled={loading}
                onClick={() => send(qp)}
                className="px-2.5 py-1 rounded-full border border-neutral-200 bg-neutral-50 hover:bg-[#181818] hover:text-[#F2C811] text-[10px] font-bold cursor-pointer transition disabled:opacity-50"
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
                disabled={loading}
                placeholder="Tanya bebas soal produk, ukuran, budget..."
                className="flex-1 px-3 py-2 rounded-xl border text-xs outline-none focus:border-black disabled:bg-neutral-50"
              />
              <button
                type="button"
                onClick={toggleVoice}
                disabled={loading}
                aria-label="Bicara ke AI"
                title="Tanya pakai suara (Bahasa Indonesia)"
                className={`p-2 rounded-xl border cursor-pointer transition ${
                  listening ? 'bg-red-600 text-white border-red-600 animate-pulse' : 'bg-white text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Kirim"
                className="p-2 rounded-xl bg-[#181818] text-[#F2C811] hover:bg-neutral-800 cursor-pointer disabled:opacity-40"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
            <a
              href={`https://wa.me/${waAdmin}?text=${encodeURIComponent('Halo Admin PNP Urban Co., saya ingin bertanya tentang produk.')}`}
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
        aria-label="Buka PNP Trail AI Assistant"
        className="flex items-center gap-2 px-4 py-3 rounded-full bg-[#181818] hover:bg-neutral-800 text-[#F2C811] shadow-2xl border border-[#F2C811]/40 text-xs font-extrabold cursor-pointer transition hover:scale-105"
      >
        {open ? <X className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
        <span className="hidden sm:inline">{open ? 'Tutup' : 'Tanya AI'}</span>
      </button>
    </div>
  );
}
