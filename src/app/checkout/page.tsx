'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Trash2, Upload, CheckCircle2 } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';

const fmt = (n: number) => 'Rp ' + Math.round(n).toLocaleString('id-ID');

interface StoreSettings {
  bank_name?: string;
  bank_account?: string;
  bank_holder?: string;
  whatsapp_admin?: string;
  qris_image_url?: string;
}

export default function CheckoutPage() {
  const { items, updateQty, removeItem, clear } = useCartStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [courier, setCourier] = useState('JNE Regular (2-3 Hari)');
  const [voucher, setVoucher] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [settings, setSettings] = useState<StoreSettings>({});
  const [createdOrder, setCreatedOrder] = useState<{ order_number: string; grand_total: number; midtrans_redirect_url?: string } | null>(null);
  const [proofImg, setProofImg] = useState('');
  const [proofSent, setProofSent] = useState(false);
  const [uploadingProof, setUploadingProof] = useState(false);

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => setSettings(d.settings || {}))
      .catch(() => {});
  }, []);

  const subtotal = items.reduce((a, b) => a + b.price * b.qty, 0);
  const code = voucher.trim().toUpperCase();
  const discount = code === 'LINKED15' ? Math.round(subtotal * 0.15) : code.startsWith('WRT35-') ? Math.round(subtotal * 0.35) : 0;
  const taxable = Math.max(0, subtotal - discount);
  const tax = Math.round(taxable * 0.11);
  const shipping = courier.includes('Click & Collect') || subtotal >= 400000 || subtotal === 0 ? 0 : 18000;
  const grandTotal = taxable + tax + shipping;

  const submitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!items.length) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: name,
          customerEmail: email,
          customerPhone: phone,
          shippingAddress: address,
          courier,
          voucherCode: code || undefined,
          paymentMethod: 'midtrans_snap',
          items: items.map((i) => ({ productId: i.productId, sku: i.sku, name: i.name, size: i.size, price: i.price, qty: i.qty })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Checkout gagal');
      setCreatedOrder(data.order);
      clear();
      if (data.order?.midtrans_redirect_url) {
        window.open(data.order.midtrans_redirect_url, '_blank');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  const handleProofFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setProofImg(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const submitProof = async () => {
    if (!createdOrder || !proofImg) return;
    setUploadingProof(true);
    const res = await fetch('/api/orders/proof', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderNumber: createdOrder.order_number, proofImageUrl: proofImg }),
    });
    setUploadingProof(false);
    if (res.ok) setProofSent(true);
  };

  if (createdOrder) {
    const waText = encodeURIComponent(
      `Halo Admin P&P Urban Co., saya sudah melakukan pembayaran untuk pesanan ${createdOrder.order_number} sebesar ${fmt(Number(createdOrder.grand_total))}.`
    );
    return (
      <main className="max-w-xl mx-auto px-4 py-12">
        <div className="rounded-3xl bg-white border p-8 text-center space-y-4">
          <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">PESANAN TERSIMPAN DI DATABASE</span>
          <h1 className="text-2xl font-extrabold">Terima Kasih! Pesanan Berhasil Dibuat</h1>
          <p className="font-mono text-lg font-black bg-[#FEF9DB] py-2 rounded-xl">{createdOrder.order_number}</p>
          <p className="text-sm text-neutral-600">
            Total Tagihan: <strong>{fmt(Number(createdOrder.grand_total))}</strong>
          </p>

          {createdOrder.midtrans_redirect_url ? (
            <a href={createdOrder.midtrans_redirect_url} target="_blank" rel="noreferrer" className="inline-block w-full py-3.5 rounded-full bg-[#141414] text-[#F2C811] font-extrabold text-xs uppercase">
              Lanjutkan Pembayaran Midtrans (QRIS / VA / E-Wallet) →
            </a>
          ) : (
            <div className="p-5 rounded-2xl bg-neutral-50 border text-xs text-left space-y-3">
              <p className="font-extrabold text-sm">Instruksi Pembayaran QRIS / Transfer Bank</p>
              {settings.qris_image_url && (
                <div className="text-center py-2">
                  <img src={settings.qris_image_url} alt="QRIS P&P Urban Co." className="w-48 h-48 mx-auto object-contain rounded-xl border bg-white p-2" />
                  <p className="text-[11px] text-neutral-500 mt-1">Scan QRIS resmi di atas menggunakan GoPay / OVO / DANA / Mobile Banking</p>
                </div>
              )}
              <div className="p-3 rounded-xl bg-white border space-y-0.5">
                <p>Bank: <strong>{settings.bank_name || 'BCA'}</strong></p>
                <p>No. Rekening: <strong className="font-mono">{settings.bank_account || '1234-5678-90'}</strong></p>
                <p>Atas Nama: <strong>{settings.bank_holder || 'P&P Urban Co.'}</strong></p>
              </div>

              {proofSent ? (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Bukti transfer berhasil dikirim! Owner akan segera memverifikasi pesananmu.</span>
                </div>
              ) : (
                <div className="space-y-2 pt-2 border-t">
                  <label className="block font-bold">Upload Bukti Transfer (JPG/PNG):</label>
                  <input type="file" accept="image/*" onChange={handleProofFile} className="text-xs w-full" />
                  {proofImg && (
                    <button
                      type="button"
                      disabled={uploadingProof}
                      onClick={submitProof}
                      className="w-full py-2.5 rounded-full bg-[#141414] text-[#F2C811] font-extrabold text-xs uppercase flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      {uploadingProof ? 'Mengirim Bukti...' : 'Kirim Bukti Pembayaran'}
                    </button>
                  )}
                </div>
              )}

              {settings.whatsapp_admin && (
                <a
                  href={`https://wa.me/${settings.whatsapp_admin.replace(/\D/g, '')}?text=${waText}`}
                  target="_blank"
                  rel="noreferrer"
                  className="block w-full py-2.5 rounded-full bg-emerald-600 text-white text-center font-bold text-xs"
                >
                  Konfirmasi via WhatsApp Admin
                </a>
              )}
            </div>
          )}

          <Link href={`/track?order=${createdOrder.order_number}`} className="inline-block text-xs font-bold underline">
            Lacak Status Pesanan Ini →
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-extrabold mb-8">Keranjang &amp; Checkout</h1>
      {!items.length ? (
        <div className="rounded-3xl bg-white border p-12 text-center">
          <p className="text-neutral-500 text-sm">Keranjang belanjamu masih kosong.</p>
          <Link href="/collections" className="mt-4 inline-block px-6 py-3 rounded-full bg-[#141414] text-[#F2C811] text-xs font-extrabold uppercase">
            Belanja Sekarang
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={submitOrder} className="lg:col-span-7 rounded-3xl bg-white border p-6 sm:p-8 space-y-4">
            <h2 className="font-extrabold text-lg">Data Pengiriman</h2>
            {error && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">{error}</div>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">Nama Penerima</label>
                <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Email</label>
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Nomor WhatsApp</label>
              <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0812..." className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Alamat Lengkap</label>
              <textarea required rows={3} value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Kurir Pengiriman</label>
              <select value={courier} onChange={(e) => setCourier(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border text-sm bg-white">
                <option>JNE Regular (2-3 Hari)</option>
                <option>SiCepat BEST (1-2 Hari)</option>
                <option>Same-Day Kurir Internal (Jabodetabek/Bandung)</option>
                <option>Click &amp; Collect — Ambil di Outlet Tangsel/Bandung (Gratis)</option>
              </select>
            </div>
            <button disabled={loading} type="submit" className="w-full py-4 rounded-full bg-[#141414] hover:bg-neutral-800 text-[#F2C811] font-extrabold text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50">
              {loading ? 'Memproses Pesanan...' : `Buat Pesanan & Bayar (${fmt(grandTotal)})`}
            </button>
          </form>

          <div className="lg:col-span-5 rounded-3xl bg-white border p-6 space-y-4 h-fit">
            <h2 className="font-extrabold text-lg">Ringkasan Item ({items.length})</h2>
            <div className="space-y-3">
              {items.map((i) => (
                <div key={`${i.productId}-${i.size}`} className="flex gap-3 items-center p-3 rounded-2xl bg-neutral-50 border">
                  <img src={i.imageUrl} alt={i.name} className="w-14 h-16 object-cover rounded-xl" />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-xs truncate">{i.name}</p>
                    <p className="text-[11px] text-neutral-500">
                      Size {i.size} · {fmt(i.price)}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <button type="button" onClick={() => updateQty(i.productId, i.size, -1)} className="w-6 h-6 rounded border bg-white text-xs font-bold cursor-pointer">
                        -
                      </button>
                      <span className="text-xs font-bold">{i.qty}</span>
                      <button type="button" onClick={() => updateQty(i.productId, i.size, 1)} className="w-6 h-6 rounded border bg-white text-xs font-bold cursor-pointer">
                        +
                      </button>
                    </div>
                  </div>
                  <button type="button" onClick={() => removeItem(i.productId, i.size)} className="text-neutral-400 hover:text-red-600 cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <input value={voucher} onChange={(e) => setVoucher(e.target.value)} placeholder="Kode Voucher (coba: LINKED15)" className="w-full px-3.5 py-2 rounded-xl border text-xs uppercase" />
            <div className="space-y-1.5 text-xs pt-2 border-t">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{fmt(subtotal)}</span>
              </div>
              <div className="flex justify-between text-emerald-700 font-bold">
                <span>Diskon</span>
                <span>-{fmt(discount)}</span>
              </div>
              <div className="flex justify-between">
                <span>PPN 11%</span>
                <span>{fmt(tax)}</span>
              </div>
              <div className="flex justify-between">
                <span>Ongkos Kirim</span>
                <span>{shipping === 0 ? 'GRATIS' : fmt(shipping)}</span>
              </div>
              <div className="flex justify-between text-base font-extrabold pt-2 border-t">
                <span>Grand Total</span>
                <span>{fmt(grandTotal)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
