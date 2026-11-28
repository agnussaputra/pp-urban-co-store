'use client';
import React, { useState } from 'react';

export default function TrackPage() {
  const [orderNo, setOrderNo] = useState('');
  const [result, setResult] = useState<{ order_number: string; customer_name: string; order_status: string; payment_status: string; tracking_number?: string; grand_total: number } | null>(null);
  const [notFound, setNotFound] = useState(false);

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotFound(false);
    const res = await fetch(`/api/orders?orderNumber=${encodeURIComponent(orderNo)}`);
    const data = await res.json();
    if (data.orders?.length) setResult(data.orders[0]);
    else { setResult(null); setNotFound(true); }
  };

  return (
    <main className="max-w-xl mx-auto px-4 py-16">
      <div className="rounded-3xl bg-white border p-8">
        <h1 className="text-2xl font-extrabold">Lacak Status Pesanan</h1>
        <p className="text-xs text-neutral-500 mt-1">Masukkan nomor pesanan (contoh: PP-20261128-1234).</p>
        <form onSubmit={search} className="mt-5 flex gap-2">
          <input required value={orderNo} onChange={(e) => setOrderNo(e.target.value)} placeholder="PP-YYYYMMDD-XXXX" className="flex-1 px-4 py-2.5 rounded-xl border text-sm uppercase" />
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#141414] text-[#F2C811] text-xs font-extrabold uppercase cursor-pointer">Lacak</button>
        </form>
        {notFound && <p className="mt-4 text-xs text-red-600 font-semibold">Nomor pesanan tidak ditemukan di database.</p>}
        {result && (
          <div className="mt-6 p-5 rounded-2xl bg-neutral-50 border space-y-2 text-xs">
            <p className="font-mono font-black text-base">{result.order_number}</p>
            <p>Penerima: <strong>{result.customer_name}</strong></p>
            <p>Status Bayar: <strong className="uppercase">{result.payment_status}</strong></p>
            <p>Status Pesanan: <span className="px-2.5 py-0.5 rounded-full bg-[#FEF9DB] font-bold uppercase">{result.order_status}</span></p>
            <p>Nomor Resi: <strong>{result.tracking_number || 'Belum diterbitkan'}</strong></p>
          </div>
        )}
      </div>
    </main>
  );
}
