'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Upload, CheckCircle2 } from 'lucide-react';
import { compressImageFile } from '@/lib/compressImage';

const fmt = (n: number) => 'Rp ' + Math.round(Number(n || 0)).toLocaleString('id-ID');

interface TrackedOrder {
  order_number: string;
  customer_name: string;
  courier: string;
  order_status: string;
  payment_status: string;
  tracking_number?: string;
  grand_total: number;
  items_json?: Array<{ name: string; size: string; qty: number; price: number }>;
}

const STEPS = [
  { key: 'pending_payment', label: 'Menunggu Bayar' },
  { key: 'paid', label: 'Lunas / Diproses' },
  { key: 'shipped', label: 'Dikirim' },
  { key: 'delivered', label: 'Selesai' },
];

export default function TrackPage() {
  const [orderNo, setOrderNo] = useState('');
  const [result, setResult] = useState<TrackedOrder | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [qrisImg, setQrisImg] = useState('/images/qris-pp-urban-co.svg');
  const [proofImg, setProofImg] = useState('');
  const [proofSent, setProofSent] = useState(false);

  const fetchOrder = async (num: string) => {
    setNotFound(false);
    setProofSent(false);
    const res = await fetch(`/api/orders?orderNumber=${encodeURIComponent(num.trim())}`);
    const data = await res.json();
    if (data.orders?.length) setResult(data.orders[0]);
    else {
      setResult(null);
      setNotFound(true);
    }
  };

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
  }, []);

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetchOrder(orderNo);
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
      fetchOrder(result.order_number);
    }
  };

  const activeIdx = result ? Math.max(0, STEPS.findIndex((s) => s.key === result.order_status)) : 0;

  return (
    <main className="max-w-2xl mx-auto px-4 py-14">
      <div className="rounded-3xl bg-white border p-6 sm:p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold">Lacak Status Pesanan</h1>
          <p className="text-xs text-neutral-500 mt-1">Masukkan nomor pesananmu (contoh: PP-20261128-4989).</p>
        </div>

        <form onSubmit={search} className="flex gap-2">
          <input required value={orderNo} onChange={(e) => setOrderNo(e.target.value)} placeholder="PP-YYYYMMDD-XXXX" className="flex-1 px-4 py-2.5 rounded-xl border text-sm uppercase" />
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#141414] text-[#F2C811] text-xs font-extrabold uppercase cursor-pointer">
            Lacak
          </button>
        </form>

        {notFound && <p className="text-xs text-red-600 font-semibold">Nomor pesanan tidak ditemukan. Pastikan penulisannya sudah benar.</p>}

        {result && (
          <div className="space-y-5">
            <div className="grid grid-cols-4 gap-2">
              {STEPS.map((s, idx) => (
                <div key={s.key} className={`p-2.5 rounded-xl text-center text-[11px] font-bold border ${idx <= activeIdx ? 'bg-[#141414] text-[#F2C811] border-[#141414]' : 'bg-neutral-50 text-neutral-400'}`}>
                  {idx + 1}. {s.label}
                </div>
              ))}
            </div>

            <div className="p-5 rounded-2xl bg-neutral-50 border space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <p className="font-mono font-black text-base">{result.order_number}</p>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FEF9DB] font-bold uppercase">{result.order_status}</span>
              </div>
              <p>Penerima: <strong>{result.customer_name}</strong></p>
              <p>Kurir: <strong>{result.courier}</strong></p>
              <p>Status Bayar: <strong className="uppercase">{result.payment_status}</strong></p>
              <p>Nomor Resi: <strong className="font-mono">{result.tracking_number || 'Belum diterbitkan'}</strong></p>
              <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t">
                <p className="text-sm font-extrabold">Total Tagihan: {fmt(result.grand_total)}</p>
                <Link href={`/invoice/${result.order_number}`} className="px-4 py-1.5 rounded-full bg-[#181818] text-[#F2C811] text-[11px] font-bold">
                  Lihat Invoice Resmi →
                </Link>
              </div>
            </div>

            {result.payment_status === 'unpaid' && (
              <div className="p-5 rounded-2xl bg-white border space-y-3 text-center">
                <p className="text-xs font-extrabold">Belum melakukan pembayaran? Scan QRIS di bawah ini:</p>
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
