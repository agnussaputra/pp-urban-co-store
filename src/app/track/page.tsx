'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Upload, CheckCircle2, Copy, Check, PackageCheck, Radio, Clock, Truck, ExternalLink } from 'lucide-react';
import { compressImageFile } from '@/lib/compressImage';

const fmt = (n: number) => 'Rp ' + Math.round(Number(n || 0)).toLocaleString('id-ID');

interface TrackingEvent {
  status: string;
  title: string;
  note: string;
  timestamp: string;
}

interface TrackedOrder {
  order_number: string;
  customer_name: string;
  courier: string;
  order_status: string;
  payment_status: string;
  tracking_number?: string;
  midtrans_redirect_url?: string;
  grand_total: number;
  created_at?: string;
  updated_at?: string;
  tracking_history_json?: TrackingEvent[];
  items_json?: Array<{ name: string; size: string; qty: number; price: number }>;
}

const STEPS = [
  { key: 'pending_payment', label: 'Menunggu Bayar' },
  { key: 'paid', label: 'Lunas' },
  { key: 'packing', label: 'Dikemas' },
  { key: 'shipped', label: 'Dikirim' },
  { key: 'delivered', label: 'Selesai' },
];

const STATUS_ID: Record<string, string> = {
  pending_payment: 'Menunggu Pembayaran',
  paid: 'Lunas / Terkonfirmasi',
  packing: 'Sedang Dikemas',
  shipped: 'Dalam Pengiriman',
  delivered: 'Selesai & Diterima',
  cancelled: 'Dibatalkan',
};

function fmtTime(iso?: string) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }) + ' WIB';
  } catch {
    return '';
  }
}

export default function TrackPage() {
  const [orderNo, setOrderNo] = useState('');
  const [result, setResult] = useState<TrackedOrder | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [qrisImg, setQrisImg] = useState('/images/qris-pp-urban-co.svg');
  const [proofImg, setProofImg] = useState('');
  const [proofSent, setProofSent] = useState(false);
  const [liveBanner, setLiveBanner] = useState('');
  const [lastSynced, setLastSynced] = useState('');
  const [copiedResi, setCopiedResi] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const prevStateRef = useRef<{ status: string; pay: string; resi: string } | null>(null);

  const fetchOrder = useCallback(async (num: string, silent = false) => {
    if (!num.trim()) return;
    if (!silent) {
      setNotFound(false);
      setProofSent(false);
    }
    try {
      const res = await fetch(`/api/orders?orderNumber=${encodeURIComponent(num.trim())}&_t=${Date.now()}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      if (data.orders?.length) {
        const next: TrackedOrder = data.orders[0];
        const prev = prevStateRef.current;
        if (silent && prev) {
          if (
            prev.status !== next.order_status ||
            prev.pay !== next.payment_status ||
            prev.resi !== (next.tracking_number || '')
          ) {
            const label = STATUS_ID[next.order_status] || next.order_status;
            setLiveBanner(
              `Status diperbarui real-time: ${label}${next.tracking_number && prev.resi !== next.tracking_number ? ` · Resi: ${next.tracking_number}` : ''}`
            );
            setTimeout(() => setLiveBanner(''), 7000);
          }
        }
        prevStateRef.current = {
          status: next.order_status,
          pay: next.payment_status,
          resi: next.tracking_number || '',
        };
        setResult(next);
        setLastSynced(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      } else if (!silent) {
        setResult(null);
        prevStateRef.current = null;
        setNotFound(true);
      }
    } catch {
      // Keep current view on transient network hiccup
    }
  }, []);

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.settings?.qris_image_url) setQrisImg(d.settings.qris_image_url);
      })
      .catch(() => {});

    const params = new URLSearchParams(window.location.search);
    const q = params.get('order');
    if (q) {
      setOrderNo(q);
      fetchOrder(q);
    }
  }, [fetchOrder]);

  // Real-time live polling every 3.5s without needing page refresh
  useEffect(() => {
    if (!result?.order_number) return;
    if (result.order_status === 'delivered' || result.order_status === 'cancelled') return;

    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchOrder(result.order_number, true);
      }
    }, 3500);

    return () => clearInterval(timer);
  }, [result?.order_number, result?.order_status, fetchOrder]);

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    prevStateRef.current = null;
    await fetchOrder(orderNo, false);
  };

  const handleProof = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    compressImageFile(file, setProofImg, 1000, 0.8);
  };

  const uploadProof = async () => {
    if (!result || !proofImg) return;
    const res = await fetch('/api/orders/proof', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderNumber: result.order_number, proofImageUrl: proofImg }),
    });
    if (res.ok) {
      setProofSent(true);
      fetchOrder(result.order_number, true);
    }
  };

  const confirmDelivered = async () => {
    if (!result) return;
    setConfirming(true);
    try {
      const res = await fetch('/api/orders/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber: result.order_number }),
      });
      if (res.ok) {
        setLiveBanner('Terima kasih! Pesanan berhasil dikonfirmasi selesai.');
        await fetchOrder(result.order_number, true);
      }
    } finally {
      setConfirming(false);
    }
  };

  const copyResi = () => {
    if (!result?.tracking_number) return;
    navigator.clipboard?.writeText(result.tracking_number);
    setCopiedResi(true);
    setTimeout(() => setCopiedResi(false), 2000);
  };

  const activeIdx = result ? Math.max(0, STEPS.findIndex((s) => s.key === result.order_status)) : 0;
  const isLive = Boolean(result && result.order_status !== 'delivered' && result.order_status !== 'cancelled');

  const historyList: TrackingEvent[] = result
    ? Array.isArray(result.tracking_history_json) && result.tracking_history_json.length > 0
      ? [...result.tracking_history_json].reverse()
      : [
          {
            status: result.order_status,
            title: STATUS_ID[result.order_status] || result.order_status,
            note: result.tracking_number
              ? `Dikirim via ${result.courier} · Resi: ${result.tracking_number}`
              : `Pesanan tercatat melalui ${result.courier}.`,
            timestamp: result.updated_at || result.created_at || new Date().toISOString(),
          },
        ]
    : [];

  return (
    <main className="max-w-2xl mx-auto px-4 py-14">
      <div className="rounded-3xl bg-white border p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold">Lacak Status Pesanan</h1>
            <p className="text-xs text-neutral-500 mt-1">Status pengiriman diperbarui otomatis secara real-time tanpa perlu refresh.</p>
          </div>
          {isLive && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
              <Radio className="w-3.5 h-3.5 animate-pulse" /> Live Sync {lastSynced ? `· ${lastSynced}` : ''}
            </span>
          )}
        </div>

        <form onSubmit={search} className="flex gap-2">
          <input required value={orderNo} onChange={(e) => setOrderNo(e.target.value)} placeholder="PP-YYYYMMDD-XXXX" className="flex-1 px-4 py-2.5 rounded-xl border text-sm uppercase" />
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#141414] text-[#F2C811] text-xs font-extrabold uppercase cursor-pointer">
            Lacak
          </button>
        </form>

        {liveBanner && (
          <div className="p-3.5 rounded-2xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-2 shadow-sm">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{liveBanner}</span>
          </div>
        )}

        {notFound && <p className="text-xs text-red-600 font-semibold">Nomor pesanan tidak ditemukan. Pastikan penulisannya sudah benar.</p>}

        {result && (
          <div className="space-y-5">
            {result.order_status === 'cancelled' ? (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold text-center">
                Pesanan ini berstatus DIBATALKAN.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {STEPS.map((s, idx) => (
                  <div
                    key={s.key}
                    className={`p-2.5 rounded-xl text-center text-[11px] font-bold border transition-all ${
                      idx <= activeIdx ? 'bg-[#141414] text-[#F2C811] border-[#141414]' : 'bg-neutral-50 text-neutral-400'
                    }`}
                  >
                    {idx + 1}. {s.label}
                  </div>
                ))}
              </div>
            )}

            <div className="p-5 rounded-2xl bg-neutral-50 border space-y-2.5 text-xs">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <p className="font-mono font-black text-base">{result.order_number}</p>
                <span className="px-3 py-1 rounded-full bg-[#FEF9DB] border border-[#F2C811]/40 font-extrabold uppercase text-[11px]">
                  {STATUS_ID[result.order_status] || result.order_status}
                </span>
              </div>
              <p>Penerima: <strong>{result.customer_name}</strong></p>
              <p>Kurir: <strong>{result.courier}</strong></p>
              <p>Status Bayar: <strong className="uppercase">{result.payment_status}</strong></p>
              <div className="flex flex-wrap items-center gap-2">
                <span>Nomor Resi:</span>
                <strong className="font-mono">{result.tracking_number || 'Belum diterbitkan'}</strong>
                {result.tracking_number && (
                  <>
                    <button
                      type="button"
                      onClick={copyResi}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border text-[11px] font-bold hover:bg-neutral-100 cursor-pointer"
                    >
                      {copiedResi ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      {copiedResi ? 'Tersalin' : 'Salin Resi'}
                    </button>
                    <a
                      href={`https://cekresi.com/?noresi=${encodeURIComponent(result.tracking_number)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border text-[11px] font-bold hover:bg-neutral-100"
                    >
                      Cek Kurir <ExternalLink className="w-3 h-3" />
                    </a>
                  </>
                )}
              </div>

              <div className="flex flex-wrap justify-between items-center gap-2 pt-3 border-t">
                <p className="text-sm font-extrabold">Total Tagihan: {fmt(result.grand_total)}</p>
                <div className="flex flex-wrap gap-2">
                  <Link href={`/passport/${result.order_number}`} className="px-3.5 py-1.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[11px] font-extrabold">
                    Paspor Digital
                  </Link>
                  <Link href={`/invoice/${result.order_number}`} className="px-4 py-1.5 rounded-full bg-[#181818] text-[#F2C811] text-[11px] font-bold">
                    Lihat Invoice Resmi →
                  </Link>
                </div>
              </div>
            </div>

            {result.order_status === 'shipped' && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs">
                  <p className="font-extrabold text-emerald-900 flex items-center gap-1.5">
                    <Truck className="w-4 h-4" /> Paket sudah sampai di tanganmu?
                  </p>
                  <p className="text-emerald-700 mt-0.5">Klik konfirmasi agar pesanan ditandai selesai.</p>
                </div>
                <button
                  type="button"
                  disabled={confirming}
                  onClick={confirmDelivered}
                  className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <PackageCheck className="w-4 h-4" />
                  {confirming ? 'Menyimpan...' : 'Pesanan Diterima'}
                </button>
              </div>
            )}

            {/* Vertical Shipping Timeline */}
            <div className="p-5 rounded-2xl bg-white border space-y-3">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> Riwayat Perjalanan Pesanan
              </h2>
              <ol className="relative border-l-2 border-neutral-200 ml-2 space-y-4">
                {historyList.map((ev, i) => (
                  <li key={`${ev.status}-${i}`} className="pl-5 relative">
                    <span
                      className={`absolute -left-[7px] top-1 w-3 h-3 rounded-full border-2 border-white ${
                        i === 0 ? 'bg-emerald-600' : 'bg-neutral-300'
                      }`}
                    />
                    <p className="text-xs font-extrabold text-[#181818]">{ev.title}</p>
                    <p className="text-xs text-neutral-600 mt-0.5">{ev.note}</p>
                    {ev.timestamp && <p className="text-[10px] text-neutral-400 mt-0.5">{fmtTime(ev.timestamp)}</p>}
                  </li>
                ))}
              </ol>
            </div>

            {result.payment_status === 'unpaid' && result.order_status !== 'cancelled' && (
              <div className="p-5 rounded-2xl bg-white border space-y-3 text-center">
                {result.midtrans_redirect_url && (
                  <a
                    href={result.midtrans_redirect_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block w-full py-3 rounded-full bg-[#141414] text-[#F2C811] font-extrabold text-xs uppercase"
                  >
                    Bayar Otomatis via Midtrans (VA / QRIS / E-Wallet) →
                  </a>
                )}
                <p className="text-xs font-extrabold pt-1">Atau scan QRIS manual di bawah ini:</p>
                <img src={qrisImg} alt="QRIS PNP Urban Co." className="w-52 mx-auto rounded-xl border p-2" />
                {proofSent ? (
                  <p className="text-xs text-emerald-700 font-bold flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Bukti bayar terkirim! Menunggu verifikasi Owner.
                  </p>
                ) : (
                  <div className="space-y-2 text-left max-w-sm mx-auto">
                    <label className="block text-xs font-bold">Upload Bukti Pembayaran:</label>
                    <input type="file" accept="image/*" onChange={handleProof} className="text-xs w-full" />
                    {proofImg && (
                      <button type="button" onClick={uploadProof} className="w-full py-2.5 rounded-full bg-[#141414] text-[#F2C811] text-xs font-extrabold uppercase flex items-center justify-center gap-1.5 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" /> Kirim Bukti Pembayaran
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
