'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Trash2, Upload, CheckCircle2, Copy, Check, QrCode, Building, Store, Printer, MapPin, Plus } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { compressImageFile } from '@/lib/compressImage';
import { SHIPPING_ZONES, calculateShippingCost } from '@/lib/shipping';

const fmt = (n: number) => 'Rp ' + Math.round(n).toLocaleString('id-ID');

interface SavedAddress {
  id: string;
  label: string;
  recipient_name: string;
  phone: string;
  full_address: string;
  is_primary: boolean;
}

interface StoreSettings {
  bank_name?: string;
  bank_account?: string;
  bank_holder?: string;
  whatsapp_admin?: string;
  qris_image_url?: string;
}

export default function CheckoutPage() {
  const { items, updateQty, removeItem, clear } = useCartStore();
  const [loggedIn, setLoggedIn] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddrId, setSelectedAddrId] = useState<string>('new');
  const [addrLabel, setAddrLabel] = useState('Rumah');
  const [saveNewAddr, setSaveNewAddr] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [courier, setCourier] = useState('JNE Regular (2-3 Hari)');
  const [shippingZone, setShippingZone] = useState('jabodetabek');
  const [paymentMethod, setPaymentMethod] = useState<'qris' | 'bank_transfer' | 'cod_outlet'>('qris');
  const [voucher, setVoucher] = useState('');
  const [appliedPct, setAppliedPct] = useState<number>(0);
  const [voucherMsg, setVoucherMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [settings, setSettings] = useState<StoreSettings>({});
  const [createdOrder, setCreatedOrder] = useState<{
    order_number: string;
    grand_total: number;
    payment_method?: string;
    midtrans_redirect_url?: string;
  } | null>(null);
  const [proofImg, setProofImg] = useState('');
  const [proofSent, setProofSent] = useState(false);
  const [uploadingProof, setUploadingProof] = useState(false);
  const [copied, setCopied] = useState('');

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => setSettings(d.settings || {}))
      .catch(() => {});

    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((me) => {
        if (me.user) {
          setLoggedIn(true);
          setName((prev) => prev || me.user.fullName || '');
          setEmail((prev) => prev || me.user.email || '');
          fetch('/api/addresses')
            .then((r) => r.json())
            .then((ad) => {
              const list: SavedAddress[] = ad.addresses || [];
              setSavedAddresses(list);
              if (list.length > 0) {
                const primary = list.find((a) => a.is_primary) || list[0];
                setSelectedAddrId(primary.id);
                setName(primary.recipient_name);
                setPhone(primary.phone);
                setAddress(primary.full_address);
              }
            })
            .catch(() => {});
        }
      })
      .catch(() => {});
  }, []);

  const subtotal = items.reduce((a, b) => a + b.price * b.qty, 0);
  const code = voucher.trim().toUpperCase();
  const fallbackPct = code === 'LINKED15' ? 15 : code.startsWith('WRT35-') ? 35 : 0;
  const activePct = appliedPct > 0 ? appliedPct : fallbackPct;
  const discount = Math.round(subtotal * (activePct / 100));
  const taxable = Math.max(0, subtotal - discount);
  const tax = Math.round(taxable * 0.11);
  const shipping = subtotal === 0 ? 0 : calculateShippingCost(shippingZone, courier, subtotal);
  const grandTotal = taxable + tax + shipping;

  const copyText = (label: string, text: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(label);
    setTimeout(() => setCopied(''), 2000);
  };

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
          shippingZone,
          voucherCode: code || undefined,
          paymentMethod,
          items: items.map((i) => ({ productId: i.productId, sku: i.sku, name: i.name, size: i.size, price: i.price, qty: i.qty })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Checkout gagal. Periksa kembali data pengirimanmu.');
      if (loggedIn && selectedAddrId === 'new' && saveNewAddr) {
        fetch('/api/addresses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ label: addrLabel || 'Rumah', recipientName: name, phone, fullAddress: address, isPrimary: savedAddresses.length === 0 }),
        }).catch(() => {});
      }
      setCreatedOrder(data.order);
      clear();
      if (data.order?.midtrans_redirect_url) {
        window.open(data.order.midtrans_redirect_url, '_blank');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat memproses pesanan.');
    } finally {
      setLoading(false);
    }
  };

  const handleProofFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    compressImageFile(file, setProofImg, 1000, 0.8);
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
    const qrisSrc = settings.qris_image_url || '/images/qris-pp-urban-co.svg';
    const waText = encodeURIComponent(
      `Halo Admin P&P Urban Co., saya sudah memesan dengan nomor ${createdOrder.order_number} (Total ${fmt(Number(createdOrder.grand_total))}). Mohon diproses ya!`
    );
    const isCod = createdOrder.payment_method === 'cod_outlet';

    return (
      <main className="max-w-xl mx-auto px-4 py-12">
        <div className="rounded-3xl bg-white border p-6 sm:p-8 text-center space-y-5 shadow-xs">
          <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">PESANAN BERHASIL DIBUAT</span>
          <h1 className="text-2xl font-extrabold">Selesaikan Pembayaran</h1>

          <div className="p-4 rounded-2xl bg-[#FEF9DB] space-y-1.5">
            <p className="text-[11px] font-bold uppercase text-neutral-600">Nomor Pesanan</p>
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <p className="font-mono text-lg font-black">{createdOrder.order_number}</p>
              <button
                type="button"
                onClick={() => copyText('order', createdOrder.order_number)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#181818] text-[#F2C811] text-[11px] font-bold cursor-pointer"
              >
                {copied === 'order' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                {copied === 'order' ? 'No. Pesanan Disalin' : 'Salin No. Pesanan'}
              </button>
            </div>
            <p className="text-sm font-extrabold pt-0.5">Total Pembayaran: {fmt(Number(createdOrder.grand_total))}</p>
          </div>

          {createdOrder.midtrans_redirect_url ? (
            <a href={createdOrder.midtrans_redirect_url} target="_blank" rel="noreferrer" className="inline-block w-full py-3.5 rounded-full bg-[#141414] text-[#F2C811] font-extrabold text-xs uppercase">
              Bayar Otomatis via Midtrans (QRIS / VA / E-Wallet) →
            </a>
          ) : isCod ? (
            <div className="p-5 rounded-2xl bg-neutral-50 border text-xs text-left space-y-2">
              <p className="font-extrabold text-sm">Bayar di Tempat / Click &amp; Collect</p>
              <p className="text-neutral-600">Tunjukkan nomor pesanan <strong>{createdOrder.order_number}</strong> saat mengambil barang di Outlet P&amp;P Urban Co. atau kepada kurir internal kami.</p>
            </div>
          ) : (
            <div className="p-5 rounded-2xl bg-neutral-50 border text-xs text-left space-y-4">
              {createdOrder.payment_method !== 'bank_transfer' && (
                <div className="text-center space-y-2">
                  <p className="font-extrabold text-sm">Scan QRIS Resmi P&amp;P Urban Co.</p>
                  <img src={qrisSrc} alt="QRIS P&P Urban Co." className="w-60 mx-auto object-contain rounded-2xl border bg-white p-2 shadow-xs" />
                  <p className="text-[11px] text-neutral-500">Bisa scan pakai GoPay, OVO, DANA, ShopeePay, BCA Mobile, Livin&apos;, BRImo, dan m-Banking lainnya.</p>
                </div>
              )}

              <div className="p-3.5 rounded-xl bg-white border space-y-1">
                <p className="font-bold text-neutral-500 uppercase text-[10px]">Atau Transfer Bank Manual</p>
                <p>Bank: <strong>{settings.bank_name || 'BCA'}</strong></p>
                <div className="flex items-center justify-between gap-2">
                  <p>No. Rekening: <strong className="font-mono text-sm">{settings.bank_account || '1234-5678-90'}</strong></p>
                  <button
                    type="button"
                    onClick={() => copyText('rek', (settings.bank_account || '1234567890').replace(/\D/g, ''))}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-neutral-100 text-[11px] font-bold cursor-pointer"
                  >
                    {copied === 'rek' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    {copied === 'rek' ? 'Disalin' : 'Salin'}
                  </button>
                </div>
                <p>Atas Nama: <strong>{settings.bank_holder || 'P&P Urban Co. (Agnus Saputra)'}</strong></p>
              </div>

              {proofSent ? (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Bukti transfer terkirim! Pesananmu sedang diverifikasi oleh Owner.</span>
                </div>
              ) : (
                <div className="space-y-2 pt-2 border-t">
                  <label className="block font-bold">Sudah bayar? Upload Bukti Transfer di sini:</label>
                  <input type="file" accept="image/*" onChange={handleProofFile} className="text-xs w-full" />
                  {proofImg && (
                    <button
                      type="button"
                      disabled={uploadingProof}
                      onClick={submitProof}
                      className="w-full py-3 rounded-full bg-[#141414] text-[#F2C811] font-extrabold text-xs uppercase flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      {uploadingProof ? 'Mengirim Bukti...' : 'Kirim Bukti Pembayaran'}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-2 justify-center pt-1">
            {settings.whatsapp_admin && (
              <a
                href={`https://wa.me/${settings.whatsapp_admin.replace(/\D/g, '')}?text=${waText}`}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2.5 rounded-full bg-emerald-600 text-white font-bold text-xs"
              >
                Konfirmasi via WhatsApp
              </a>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border bg-white font-bold text-xs cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Cetak Struk
            </button>
          </div>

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
          <form onSubmit={submitOrder} className="lg:col-span-7 rounded-3xl bg-white border p-6 sm:p-8 space-y-5">
            <h2 className="font-extrabold text-lg">Data Pengiriman</h2>
            {loggedIn && savedAddresses.length > 0 && (
              <div className="space-y-2.5 p-4 rounded-2xl bg-neutral-50 border">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-extrabold flex items-center gap-1.5"><MapPin className="w-4 h-4 text-[#B45309]" /> Pilih Alamat Tersimpan</p>
                  <button
                    type="button"
                    onClick={() => { setSelectedAddrId('new'); setAddress(''); }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold underline cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> Pakai Alamat Lain
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {savedAddresses.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => {
                        setSelectedAddrId(a.id);
                        setName(a.recipient_name);
                        setPhone(a.phone);
                        setAddress(a.full_address);
                      }}
                      className={`p-3 rounded-xl border text-left text-xs cursor-pointer transition ${
                        selectedAddrId === a.id ? 'bg-[#FEF9DB] border-[#181818]' : 'bg-white hover:bg-neutral-100'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="font-extrabold">{a.label}</span>
                        {a.is_primary && <span className="px-1.5 py-0.5 rounded bg-[#181818] text-[#F2C811] text-[9px] font-extrabold">UTAMA</span>}
                      </div>
                      <p className="font-semibold mt-1 truncate">{a.recipient_name} · {a.phone}</p>
                      <p className="text-[11px] text-neutral-500 line-clamp-2 mt-0.5">{a.full_address}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {error && <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold leading-relaxed">{error}</div>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">Nama Penerima</label>
                <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama lengkap penerima" className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Email</label>
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@contoh.com" className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Nomor WhatsApp</label>
              <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0812xxxxxxxx" className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Alamat Lengkap</label>
              <textarea required rows={3} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Jl. Contoh No. 12, Kec., Kota, Kode Pos" className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
            </div>
            {loggedIn && selectedAddrId === 'new' && (
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-neutral-50 border text-xs">
                <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
                  <input type="checkbox" checked={saveNewAddr} onChange={(e) => setSaveNewAddr(e.target.checked)} className="accent-[#181818]" />
                  <span>Simpan alamat ini ke Buku Alamat saya</span>
                </label>
                {saveNewAddr && (
                  <select value={addrLabel} onChange={(e) => setAddrLabel(e.target.value)} className="px-2.5 py-1 rounded-lg border bg-white text-xs font-bold">
                    <option>Rumah</option>
                    <option>Kantor</option>
                    <option>Kos</option>
                    <option>Lainnya</option>
                  </select>
                )}
              </div>
            )}
            <div>
              <label className="block text-xs font-bold mb-1">Kurir Pengiriman</label>
              <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-neutral-500 uppercase">Zona Wilayah Pengiriman (Estimasi Ongkir Otomatis)</label>
                  <select value={shippingZone} onChange={(e) => setShippingZone(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border text-sm bg-white">
                    {SHIPPING_ZONES.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.label} · Est. {z.eta} (Mulai Rp {z.baseRate.toLocaleString('id-ID')})
                      </option>
                    ))}
                  </select>
                </div>
                <select value={courier} onChange={(e) => setCourier(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border text-sm bg-white">
                <option>JNE Regular (2-3 Hari)</option>
                <option>SiCepat BEST (1-2 Hari)</option>
                <option>Same-Day Kurir Internal (Jabodetabek/Bandung)</option>
                <option>Click &amp; Collect — Ambil di Outlet Tangsel/Bandung (Gratis)</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold">Metode Pembayaran</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  { id: 'qris', title: 'QRIS Instan', desc: 'GoPay, OVO, DANA, m-Banking', icon: <QrCode className="w-4 h-4" /> },
                  { id: 'bank_transfer', title: 'Transfer Bank', desc: `${settings.bank_name || 'BCA'} / Antar Bank`, icon: <Building className="w-4 h-4" /> },
                  { id: 'cod_outlet', title: 'COD / Outlet', desc: 'Bayar saat ambil/terima', icon: <Store className="w-4 h-4" /> },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id as 'qris' | 'bank_transfer' | 'cod_outlet')}
                    className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                      paymentMethod === m.id ? 'border-[#141414] bg-[#FEF9DB]' : 'bg-white hover:bg-neutral-50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-extrabold text-xs">
                      {m.icon}
                      <span>{m.title}</span>
                    </div>
                    <p className="text-[11px] text-neutral-500 mt-1">{m.desc}</p>
                  </button>
                ))}
              </div>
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
                      <button type="button" disabled={i.qty <= 1} onClick={() => updateQty(i.productId, i.size, -1)} className="w-6 h-6 rounded border bg-white text-xs font-bold cursor-pointer">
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
            <div className="space-y-1.5">
              <div className="flex gap-2">
                <input
                  value={voucher}
                  onChange={(e) => { setVoucher(e.target.value); setAppliedPct(0); setVoucherMsg(''); }}
                  placeholder="Kode Voucher (coba: LINKED15)"
                  className="flex-1 px-3.5 py-2 rounded-xl border text-xs uppercase"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!voucher.trim()) return;
                    const r = await fetch(`/api/vouchers?code=${encodeURIComponent(voucher.trim())}`);
                    const d = await r.json();
                    if (r.ok && d.voucher) {
                      if (subtotal < Number(d.voucher.min_order || 0)) {
                        setVoucherMsg(`Minimal belanja Rp ${Math.round(Number(d.voucher.min_order)).toLocaleString('id-ID')} untuk kode ini.`);
                        setAppliedPct(0);
                      } else {
                        setAppliedPct(Number(d.voucher.discount_pct));
                        setVoucherMsg(`Voucher ${d.voucher.code} aktif (-${d.voucher.discount_pct}%)!`);
                      }
                    } else {
                      setAppliedPct(0);
                      setVoucherMsg(d.error || 'Kode voucher tidak berlaku.');
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-[#141414] text-[#F2C811] text-xs font-extrabold uppercase cursor-pointer"
                >
                  Pakai
                </button>
              </div>
              {voucherMsg && <p className={`text-[11px] font-bold ${appliedPct > 0 ? 'text-emerald-700' : 'text-red-600'}`}>{voucherMsg}</p>}
            </div>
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
