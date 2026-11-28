'use client';
import React, { useState } from 'react';

export default function LifetimeWarrantyPage() {
  const [form, setForm] = useState({ orderNumber: '', customerName: '', customerEmail: '', productName: 'Komeru Taslan Parka Olive', damageType: 'Zipper / Resleting', description: '' });
  const [done, setDone] = useState<string>('');
  const [err, setErr] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    const res = await fetch('/api/warranty', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    const data = await res.json();
    if (!res.ok) { setErr(data.error || 'Gagal mengirim klaim'); return; }
    setDone(data.claim.claim_number);
  };

  return (
    <main className="max-w-3xl mx-auto px-4 py-12">
      <div className="rounded-3xl bg-white border p-8">
        <span className="px-3 py-1 rounded-full bg-[#FEF9DB] text-[#92400E] text-xs font-bold">Outerwear &amp; Bags · Estimasi 14–21 Hari Kerja</span>
        <h1 className="text-3xl font-extrabold mt-3">Portal Klaim Lifetime Warranty</h1>
        <p className="text-sm text-neutral-600 mt-1">Reparasi jahitan, resleting, dan buckle gratis—atau voucher kompensasi 35% jika produk tidak dapat diperbaiki.</p>
        {err && <div className="mt-4 p-3 rounded-xl bg-red-50 text-red-700 text-xs">{err}</div>}
        {done ? (
          <div className="mt-6 p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-sm">
            Klaim garansi berhasil tercatat dengan nomor <strong className="font-mono">{done}</strong>. Tim CS P&amp;P Urban Co. akan merespons maksimal 3 hari kerja.
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className="block text-xs font-bold mb-1">Nomor Pesanan</label><input required value={form.orderNumber} onChange={(e) => setForm({ ...form, orderNumber: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" /></div>
            <div><label className="block text-xs font-bold mb-1">Nama Lengkap</label><input required value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" /></div>
            <div><label className="block text-xs font-bold mb-1">Email</label><input required type="email" value={form.customerEmail} onChange={(e) => setForm({ ...form, customerEmail: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" /></div>
            <div>
              <label className="block text-xs font-bold mb-1">Jenis Kerusakan</label>
              <select value={form.damageType} onChange={(e) => setForm({ ...form, damageType: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border text-sm bg-white">
                <option>Zipper / Resleting</option><option>Jahitan Lepas</option><option>Buckle / Strap</option><option>Robek Kain</option>
              </select>
            </div>
            <div className="sm:col-span-2"><label className="block text-xs font-bold mb-1">Nama Produk</label><input required value={form.productName} onChange={(e) => setForm({ ...form, productName: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" /></div>
            <div className="sm:col-span-2"><label className="block text-xs font-bold mb-1">Keterangan Kerusakan</label><textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" /></div>
            <div className="sm:col-span-2"><button type="submit" className="w-full py-3.5 rounded-full bg-[#141414] text-[#F2C811] font-extrabold text-xs uppercase cursor-pointer">Kirim Pengajuan Garansi</button></div>
          </form>
        )}
      </div>
    </main>
  );
}
