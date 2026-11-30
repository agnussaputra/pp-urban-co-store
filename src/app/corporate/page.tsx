'use client';
import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';

const fmt = (n: number) => 'Rp ' + Math.round(n).toLocaleString('id-ID');
const QTY_PRESETS = [24, 40, 80, 150, 300];

export default function CorporateB2BPage() {
  const [companyName, setCompanyName] = useState('');
  const [picName, setPicName] = useState('');
  const [picEmail, setPicEmail] = useState('');
  const [productName, setProductName] = useState('Komeru Taslan Parka Custom');
  const [basePrice, setBasePrice] = useState(385000);
  const [qtyInput, setQtyInput] = useState('50');
  const [note, setNote] = useState('');
  const [done, setDone] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const parsedQty = parseInt(qtyInput, 10);
  const qty = Number.isNaN(parsedQty) ? 24 : Math.max(24, Math.min(5000, parsedQty));
  const discPct = qty >= 150 ? 25 : qty >= 80 ? 20 : qty >= 40 ? 15 : 10;
  const unitPrice = Math.round(basePrice * (1 - discPct / 100));
  const totalEstimate = unitPrice * qty;

  const adjustQty = (delta: number) => {
    const next = Math.max(24, Math.min(5000, qty + delta));
    setQtyInput(String(next));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Number.isNaN(parsedQty) || parsedQty < 24) {
      setErr('Minimal pemesanan Corporate/Mitra adalah 24 pcs.');
      return;
    }
    setLoading(true);
    setErr('');
    try {
      const res = await fetch('/api/b2b', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyName, picName, picEmail, productName, qty, unitPrice, totalEstimate, note }),
      });
      const data = await res.json();
      if (!res.ok) setErr(data.error || 'Gagal mengirim pengajuan penawaran.');
      else setDone(data.rfq.rfq_number);
    } catch {
      setErr('Terjadi gangguan koneksi. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="max-w-4xl mx-auto px-4 py-12">
      <div className="rounded-3xl bg-white border p-6 sm:p-8">
        <span className="px-3 py-1 rounded-full bg-neutral-100 text-xs font-bold">MOQ 24 PCS · CUSTOM BORDIR LOGO</span>
        <h1 className="text-3xl font-extrabold mt-3">Corporate / B2B Custom Order</h1>
        {done ? (
          <div className="mt-6 p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-sm">
            Permintaan penawaran tercatat dengan nomor <strong className="font-mono">{done}</strong>. Tim B2B P&amp;P Urban Co. akan mengirimkan Quotation PDF ke email Anda.
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <form onSubmit={submit} className="space-y-3.5">
              {err && <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-semibold">{err}</div>}
              <input required placeholder="Nama Perusahaan / Instansi" value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
              <input required placeholder="Nama PIC" value={picName} onChange={(e) => setPicName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
              <input required type="email" placeholder="Email Perusahaan" value={picEmail} onChange={(e) => setPicEmail(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
              <select
                onChange={(e) => {
                  const [n, p] = e.target.value.split('|');
                  setProductName(n);
                  setBasePrice(Number(p));
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border text-sm bg-white"
              >
                <option value="Komeru Taslan Parka Custom|385000">Komeru Taslan Parka Custom</option>
                <option value="Bromo Half-Zip Anorak Custom|425000">Bromo Half-Zip Anorak Custom</option>
                <option value="Yukon Windbreaker Custom|450000">Yukon Windbreaker Custom</option>
                <option value="Denali Rucksack 28L Custom|495000">Denali Rucksack 28L Custom</option>
                <option value="Semeru Weekender Duffel 45L Custom|545000">Semeru Weekender Duffel 45L Custom</option>
                <option value="Ciremai Heavy Overshirt Custom|285000">Ciremai Heavy Overshirt Custom</option>
              </select>

              {/* Input Angka Presisi + Stepper + Quick Presets */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-neutral-700">
                  Jumlah Pesanan (MOQ 24 pcs — ketik angka langsung)
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => adjustQty(-10)}
                    disabled={qty <= 24}
                    aria-label="Kurangi 10 pcs"
                    className="w-10 h-10 rounded-xl border bg-white hover:bg-neutral-50 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <div className="relative flex-1">
                    <input
                      type="number"
                      min={24}
                      max={5000}
                      required
                      value={qtyInput}
                      onChange={(e) => setQtyInput(e.target.value)}
                      onBlur={() => setQtyInput(String(qty))}
                      className="w-full px-3.5 py-2.5 pr-12 rounded-xl border text-sm font-extrabold text-center"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-neutral-400">
                      pcs
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => adjustQty(10)}
                    aria-label="Tambah 10 pcs"
                    className="w-10 h-10 rounded-xl border bg-white hover:bg-neutral-50 flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {QTY_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setQtyInput(String(preset))}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition ${
                        qty === preset ? 'bg-[#141414] text-[#F2C811] border-[#141414]' : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
                      }`}
                    >
                      {preset} pcs
                    </button>
                  ))}
                </div>
              </div>

              <textarea placeholder="Catatan bordir logo / warna..." value={note} onChange={(e) => setNote(e.target.value)} rows={2} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
              <button disabled={loading} type="submit" className="w-full py-3.5 rounded-full bg-[#141414] text-[#F2C811] font-extrabold text-xs uppercase cursor-pointer disabled:opacity-50">
                {loading ? 'Mengirim...' : 'Ajukan RFQ'}
              </button>
            </form>

            <div className="rounded-2xl bg-[#141414] text-white p-6 flex flex-col justify-between">
              <div className="space-y-3 text-sm">
                <p className="text-xs uppercase text-[#F2C811] font-bold">Estimasi Harga Grosir ({qty} pcs)</p>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Diskon Tier</span>
                  <span className="font-bold text-[#F2C811]">{discPct}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Harga Satuan</span>
                  <span className="font-bold">{fmt(unitPrice)}</span>
                </div>
                <div className="flex justify-between text-lg font-extrabold pt-3 border-t border-neutral-800">
                  <span>Total Estimasi</span>
                  <span className="text-[#F2C811]">{fmt(totalEstimate)}</span>
                </div>
                <div className="pt-3 text-[11px] text-neutral-400 space-y-1 border-t border-neutral-800/70">
                  <p>Tier Diskon Otomatis:</p>
                  <p>• 24–39 pcs: Diskon 10% · 40–79 pcs: Diskon 15%</p>
                  <p>• 80–149 pcs: Diskon 20% · 150+ pcs: Diskon 25%</p>
                </div>
              </div>
              <p className="text-[11px] text-neutral-400 mt-4">Tersedia faktur pajak PPN 11% dan termin DP 50% / NET 30.</p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
