'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  ShieldCheck,
  Building2,
  Settings,
  Plus,
  Trash2,
  Pencil,
  Eye,
  X,
  KeyRound,
  Download,
  Printer,
  Copy,
  Ticket,
  Users,
  Ban,
  CheckCircle2,
} from 'lucide-react';

type Tab = 'overview' | 'products' | 'orders' | 'users' | 'vouchers' | 'warranty' | 'b2b' | 'settings';
const fmt = (n: number) => 'Rp ' + Math.round(Number(n)).toLocaleString('id-ID');

interface ProductItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  description: string;
  image_url: string;
  is_active: boolean;
}

interface OrderItem {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email?: string;
  customer_phone?: string;
  shipping_address?: string;
  courier?: string;
  items_json?: Array<{ name: string; size: string; qty: number; price: number }>;
  grand_total: number;
  payment_status: string;
  order_status: string;
  tracking_number?: string;
  payment_proof_url?: string;
  created_at?: string;
}

export default function OwnerPanelPage() {
  const [authState, setAuthState] = useState<'loading' | 'denied' | 'ok'>('loading');
  const [tab, setTab] = useState<Tab>('overview');
  const [aiInsight, setAiInsight] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const runAiCopilot = async () => {
    setAiLoading(true);
    try {
      const res = await fetch('/api/owner/ai-insights', { method: 'POST' });
      const d = await res.json();
      if (d.insight) setAiInsight(d.insight);
    } finally {
      setAiLoading(false);
    }
  };
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [claims, setClaims] = useState<Array<{ id: string; claim_number: string; customer_name: string; product_name: string; damage_type: string; status: string; voucher_code?: string }>>([]);
  const [vouchers, setVouchers] = useState<Array<{ id: string; code: string; discount_pct: number; min_order: number; is_active: boolean }>>([]);
  const [vCode, setVCode] = useState('');
  const [vPct, setVPct] = useState('15');
  const [vMin, setVMin] = useState('0');
  const [customers, setCustomers] = useState<Array<{ id: string; full_name: string; email: string; phone?: string; role: string; email_verified: boolean; is_blocked: boolean; order_count: number; created_at?: string }>>([]);
  const [rfqs, setRfqs] = useState<Array<{ id: string; rfq_number: string; company_name: string; product_name?: string; qty: number; total_estimate: number; status: string }>>([]);
  const [toast, setToast] = useState('');

  // Add product form
  const [pSku, setPSku] = useState('');
  const [pName, setPName] = useState('');
  const [pCat, setPCat] = useState('Outerwear');
  const [pPrice, setPPrice] = useState('395000');
  const [pStock, setPStock] = useState('25');
  const [pDesc, setPDesc] = useState('Material tahan air 10.000mm dengan jahitan seam-sealed dan Lifetime Warranty.');
  const [pImg, setPImg] = useState('/images/prod-parka.jpg');

  const [editProd, setEditProd] = useState<ProductItem | null>(null);
  const [proofModal, setProofModal] = useState<{ orderNo: string; url: string } | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(null);
  const [customResi, setCustomResi] = useState('');

  // Store settings
  const [bankName, setBankName] = useState('BCA');
  const [bankAccount, setBankAccount] = useState('');
  const [bankHolder, setBankHolder] = useState('');
  const [waAdmin, setWaAdmin] = useState('');
  const [qrisImg, setQrisImg] = useState('');
  const [heroSlide1, setHeroSlide1] = useState('');
  const [heroSlide2, setHeroSlide2] = useState('');
  const [heroSlide3, setHeroSlide3] = useState('');
  const [promoBarText, setPromoBarText] = useState('');

  // Change password
  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');

  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(''), 3000);
  };

  const applyBootstrapData = (d: {
    products?: ProductItem[];
    orders?: OrderItem[];
    claims?: Array<{ id: string; claim_number: string; customer_name: string; product_name: string; damage_type: string; status: string; voucher_code?: string }>;
    rfqs?: Array<{ id: string; rfq_number: string; company_name: string; product_name?: string; qty: number; total_estimate: number; status: string }>;
    vouchers?: Array<{ id: string; code: string; discount_pct: number; min_order: number; is_active: boolean }>;
    users?: Array<{ id: string; full_name: string; email: string; phone?: string; role: string; email_verified: boolean; is_blocked: boolean; order_count: number; created_at?: string }>;
    settings?: Record<string, string>;
  }) => {
    setProducts(d.products || []);
    setOrders(d.orders || []);
    setClaims(d.claims || []);
    setRfqs(d.rfqs || []);
    setVouchers(d.vouchers || []);
    if (Array.isArray(d.users)) setCustomers(d.users);
    if (d.settings) {
      setBankName(d.settings.bank_name || 'BCA');
      setBankAccount(d.settings.bank_account || '');
      setBankHolder(d.settings.bank_holder || '');
      setWaAdmin(d.settings.whatsapp_admin || '');
      setQrisImg(d.settings.qris_image_url || '');
      setHeroSlide1(d.settings.hero_slide_1 || '');
      setHeroSlide2(d.settings.hero_slide_2 || '');
      setHeroSlide3(d.settings.hero_slide_3 || '');
      setPromoBarText(d.settings.promo_bar_text || '');
    }
  };

  const loadAll = async () => {
    try {
      const res = await fetch('/api/owner/bootstrap', { cache: 'no-store' });
      if (res.status === 403 || res.status === 401) {
        setAuthState('denied');
        return;
      }
      if (!res.ok) return;
      const d = await res.json();
      setAuthState('ok');
      applyBootstrapData(d);
      try {
        sessionStorage.setItem('pp-owner-cache-v1', JSON.stringify(d));
      } catch {}
    } catch {}
  };

  useEffect(() => {
    try {
      const cached = sessionStorage.getItem('pp-owner-cache-v1');
      if (cached) {
        applyBootstrapData(JSON.parse(cached));
        setAuthState('ok');
      }
    } catch {}
    loadAll();
  }, []);

  const readImageFile = (file: File | undefined, cb: (dataUrl: string) => void, maxW = 1400) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxW / img.width);
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          cb(canvas.toDataURL('image/jpeg', 0.8));
        } else {
          cb(reader.result as string);
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sku: pSku || `PP-${Date.now().toString().slice(-4)}`,
        name: pName,
        category: pCat,
        price: Number(pPrice),
        stock: Number(pStock),
        description: pDesc,
        imageUrl: pImg,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || 'Gagal menambah produk');
      return;
    }
    setPName('');
    setPSku('');
    notify('Produk tersimpan permanen di PostgreSQL & langsung tampil di Storefront!');
    loadAll();
  };

  const handleSaveEditProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProd) return;
    const res = await fetch(`/api/products/${editProd.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: editProd.name,
        category: editProd.category,
        price: Number(editProd.price),
        stock: Number(editProd.stock),
        description: editProd.description,
        imageUrl: editProd.image_url,
      }),
    });
    if (!res.ok) {
      notify('Gagal memperbarui produk');
      return;
    }
    setEditProd(null);
    notify('Perubahan produk tersimpan di database!');
    loadAll();
  };

  const deleteProduct = async (id: string) => {
    await fetch(`/api/products/${id}`, { method: 'DELETE' });
    notify('Produk dihapus');
    loadAll();
  };

  const updateOrder = async (id: string, orderStatus: string, paymentStatus?: string, customTracking?: string) => {
    await fetch(`/api/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderStatus,
        paymentStatus,
        trackingNumber: customTracking || (orderStatus === 'shipped' ? `JNE-${Date.now().toString().slice(-8)}` : undefined),
      }),
    });
    notify(`Status pesanan diubah ke ${orderStatus}`);
    loadAll();
  };

  const updateClaim = async (id: string, status: string) => {
    await fetch('/api/warranty', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    notify(`Status garansi diperbarui: ${status}`);
    loadAll();
  };

  const updateRfq = async (id: string, status: string) => {
    await fetch('/api/b2b', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    notify(`Status RFQ B2B diperbarui: ${status}`);
    loadAll();
  };

  const exportOrdersCsv = () => {
    const header = ['Order Number', 'Pelanggan', 'Email', 'Total (IDR)', 'Status Bayar', 'Status Pesanan', 'Nomor Resi', 'Tanggal'];
    const rows = orders.map((o) => [
      o.order_number,
      `"${(o.customer_name || '').replace(/"/g, '""')}"`,
      o.customer_email || '',
      Math.round(Number(o.grand_total || 0)),
      o.payment_status,
      o.order_status,
      o.tracking_number || '-',
      o.created_at ? new Date(o.created_at).toLocaleDateString('id-ID') : '',
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-penjualan-pp-urban-co-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Laporan Penjualan (.CSV) berhasil diunduh!');
  };

  const handleSaveSettings = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const res = await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bank_name: bankName,
        bank_account: bankAccount,
        bank_holder: bankHolder,
        whatsapp_admin: waAdmin,
        qris_image_url: qrisImg,
        hero_slide_1: heroSlide1,
        hero_slide_2: heroSlide2,
        hero_slide_3: heroSlide3,
        promo_bar_text: promoBarText,
      }),
    });
    if (res.ok) notify('Pengaturan QRIS & Rekening Toko tersimpan!');
    else notify('Gagal menyimpan pengaturan');
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword: curPass, newPassword: newPass }),
    });
    const d = await res.json();
    if (!res.ok) {
      notify(d.error || 'Gagal mengganti password');
      return;
    }
    setCurPass('');
    setNewPass('');
    notify('Password Owner berhasil diganti!');
  };

  if (authState === 'loading') return <div className="p-20 text-center text-sm text-neutral-500">Memverifikasi akses Owner...</div>;

  if (authState === 'denied') {
    return (
      <main className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="rounded-3xl bg-white border p-8 space-y-4">
          <h1 className="text-2xl font-extrabold">Akses Khusus Owner</h1>
          <p className="text-sm text-neutral-600">
            Silakan login menggunakan akun Owner (<code>bastukagnus@gmail.com</code>) untuk mengelola katalog produk, pesanan, QRIS, dan laporan penjualan.
          </p>
          <Link href="/login" className="inline-block px-6 py-3 rounded-full bg-[#141414] text-[#F2C811] text-xs font-extrabold uppercase">
            Login sebagai Owner →
          </Link>
        </div>
      </main>
    );
  }

  const totalRev = orders.reduce((a, b) => a + Number(b.grand_total || 0), 0);
  const paidRev = orders.filter((o) => o.payment_status === 'paid' || o.order_status === 'paid' || o.order_status === 'shipped' || o.order_status === 'delivered').reduce((a, b) => a + Number(b.grand_total || 0), 0);
  const statusCounts = [
    { label: 'Menunggu Bayar', count: orders.filter((o) => o.order_status === 'pending_payment').length, color: 'bg-amber-400' },
    { label: 'Lunas / Diproses', count: orders.filter((o) => o.order_status === 'paid').length, color: 'bg-emerald-500' },
    { label: 'Dikirim', count: orders.filter((o) => o.order_status === 'shipped').length, color: 'bg-blue-500' },
    { label: 'Selesai', count: orders.filter((o) => o.order_status === 'delivered').length, color: 'bg-[#141414]' },
  ];

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
      <aside className="lg:col-span-3 rounded-3xl bg-[#141414] text-white p-6 space-y-2 h-fit">
        <p className="text-[11px] uppercase tracking-widest text-[#F2C811] font-bold mb-3">Owner Backoffice (Live DB)</p>
        {[
          { k: 'overview', label: 'Executive BI & Laporan', icon: <LayoutDashboard className="w-4 h-4" /> },
          { k: 'products', label: `Produk (${products.length})`, icon: <Package className="w-4 h-4" /> },
          { k: 'orders', label: `Pesanan (${orders.length})`, icon: <ShoppingCart className="w-4 h-4" /> },
          { k: 'users', label: `Pelanggan (${customers.length})`, icon: <Users className="w-4 h-4" /> },
          { k: 'vouchers', label: `Voucher (${vouchers.length})`, icon: <Ticket className="w-4 h-4" /> },
          { k: 'warranty', label: `Warranty (${claims.length})`, icon: <ShieldCheck className="w-4 h-4" /> },
          { k: 'b2b', label: `Corporate B2B (${rfqs.length})`, icon: <Building2 className="w-4 h-4" /> },
          { k: 'settings', label: 'QRIS & Keamanan', icon: <Settings className="w-4 h-4" /> },
        ].map((m) => (
          <button
            key={m.k}
            type="button"
            onClick={() => setTab(m.k as Tab)}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
              tab === m.k ? 'bg-[#F2C811] text-black' : 'text-neutral-300 hover:bg-white/10'
            }`}
          >
            {m.icon}
            <span>{m.label}</span>
          </button>
        ))}
      </aside>

      <div className="lg:col-span-9 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white border border-t-4 border-t-[#F2C811] p-4">
            <p className="text-xs text-neutral-500">Total Omzet DB</p>
            <p className="text-lg font-extrabold mt-1">{fmt(totalRev)}</p>
          </div>
          <div className="rounded-2xl bg-white border border-t-4 border-t-emerald-600 p-4">
            <p className="text-xs text-neutral-500">Omzet Terbayar</p>
            <p className="text-lg font-extrabold mt-1 text-emerald-700">{fmt(paidRev)}</p>
          </div>
          <div className="rounded-2xl bg-white border border-t-4 border-t-[#141414] p-4">
            <p className="text-xs text-neutral-500">Produk Live</p>
            <p className="text-lg font-extrabold mt-1">{products.length}</p>
          </div>
          <div className="rounded-2xl bg-white border border-t-4 border-t-indigo-600 p-4">
            <p className="text-xs text-neutral-500">Pesanan / Garansi / B2B</p>
            <p className="text-lg font-extrabold mt-1">{orders.length} / {claims.length} / {rfqs.length}</p>
          </div>
        </div>

        {tab === 'overview' && (
          <div className="space-y-5">
            <div className="rounded-3xl bg-[#141414] text-white p-6 space-y-3 border border-[#F2C811]/30">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#F2C811]">AI Executive Co-Pilot · Groq Live</p>
                  <h2 className="font-extrabold text-base mt-0.5">Analisis Bisnis &amp; Rekomendasi Restock Instan</h2>
                </div>
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={runAiCopilot}
                  className="px-4 py-2 rounded-full bg-[#F2C811] text-[#141414] text-xs font-extrabold uppercase cursor-pointer disabled:opacity-50"
                >
                  {aiLoading ? 'Menganalisis DB...' : 'Analisis Bisnis AI (1-Klik)'}
                </button>
              </div>
              {aiInsight && (
                <div className="p-4 rounded-2xl bg-white/10 text-xs text-neutral-100 whitespace-pre-line leading-relaxed">
                  {aiInsight}
                </div>
              )}
            </div>

          <div className="rounded-3xl bg-white border p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-extrabold text-lg">Ringkasan Distribusi Pesanan</h2>
                <p className="text-xs text-neutral-500">Data langsung dari database PostgreSQL Supabase.</p>
              </div>
              <button
                type="button"
                onClick={exportOrdersCsv}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#141414] text-[#F2C811] text-xs font-extrabold uppercase cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Export Laporan (.CSV / Excel)
              </button>
            </div>
            <div className="space-y-3">
              {statusCounts.map((s) => {
                const pct = orders.length ? Math.round((s.count / orders.length) * 100) : 0;
                return (
                  <div key={s.label} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold">
                      <span>{s.label}</span>
                      <span>{s.count} pesanan ({pct}%)</span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-neutral-100 overflow-hidden">
                      <div className={`h-full rounded-full ${s.color}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          </div>
        )}

        {(tab === 'overview' || tab === 'orders') && (
          <div className="rounded-3xl bg-white border p-6 overflow-x-auto">
            <div className="flex items-center justify-between mb-4 gap-3">
              <h2 className="font-extrabold text-lg">Daftar Pesanan Masuk (PostgreSQL Live)</h2>
              {tab === 'orders' && (
                <button type="button" onClick={exportOrdersCsv} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border text-xs font-bold cursor-pointer hover:bg-neutral-50">
                  <Download className="w-3.5 h-3.5" /> CSV
                </button>
              )}
            </div>
            {!orders.length ? (
              <p className="text-xs text-neutral-500">Belum ada pesanan masuk.</p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b text-neutral-500 uppercase">
                    <th className="py-2">Order No</th>
                    <th>Pelanggan</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Bukti Bayar</th>
                    <th className="text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td className="py-3 font-mono font-bold">{o.order_number}</td>
                      <td className="py-3">{o.customer_name}</td>
                      <td className="py-3 font-bold">{fmt(o.grand_total)}</td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 rounded-full bg-[#FEF9DB] font-bold uppercase">{o.order_status}</span>
                      </td>
                      <td className="py-3">
                        {o.payment_proof_url ? (
                          <button
                            type="button"
                            onClick={() => setProofModal({ orderNo: o.order_number, url: o.payment_proof_url! })}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-bold cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" /> Lihat Bukti
                          </button>
                        ) : (
                          <span className="text-neutral-400">Belum ada</span>
                        )}
                      </td>
                      <td className="py-3 text-right space-x-1 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedOrder(o);
                            setCustomResi(o.tracking_number || `JNE-${Date.now().toString().slice(-8)}`);
                          }}
                          className="px-2.5 py-1 rounded border bg-white hover:bg-neutral-50 font-bold cursor-pointer"
                        >
                          Detail &amp; Label
                        </button>
                        <button type="button" onClick={() => updateOrder(o.id, 'paid', 'paid')} className="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold cursor-pointer">
                          Lunas
                        </button>
                        <button type="button" onClick={() => updateOrder(o.id, 'packing', 'paid')} className="px-2.5 py-1 rounded bg-amber-500 text-white font-bold cursor-pointer">
                          Dikemas
                        </button>
                        <button type="button" onClick={() => updateOrder(o.id, 'shipped')} className="px-2.5 py-1 rounded bg-[#141414] text-[#F2C811] font-bold cursor-pointer">
                          Kirim + Resi
                        </button>
                        <button type="button" onClick={() => updateOrder(o.id, 'delivered')} className="px-2.5 py-1 rounded bg-neutral-200 font-bold cursor-pointer">
                          Selesai
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === 'products' && (
          <div className="space-y-6">
            <form onSubmit={handleAddProduct} className="rounded-3xl bg-white border p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <h2 className="sm:col-span-2 font-extrabold text-lg flex items-center gap-2">
                <Plus className="w-5 h-5" /> Tambah Produk Baru ke Storefront
              </h2>
              <input required placeholder="Nama Produk (mis. Selva Mustard Parka)" value={pName} onChange={(e) => setPName(e.target.value)} className="px-3.5 py-2.5 rounded-xl border text-sm" />
              <input placeholder="SKU (opsional, otomatis jika kosong)" value={pSku} onChange={(e) => setPSku(e.target.value)} className="px-3.5 py-2.5 rounded-xl border text-sm uppercase" />
              <select value={pCat} onChange={(e) => setPCat(e.target.value)} className="px-3.5 py-2.5 rounded-xl border text-sm bg-white">
                <option>Outerwear</option>
                <option>Bags</option>
                <option>Apparel</option>
                <option>Accessories</option>
              </select>
              <div className="flex gap-2">
                <input required type="number" placeholder="Harga (Rp)" value={pPrice} onChange={(e) => setPPrice(e.target.value)} className="flex-1 px-3.5 py-2.5 rounded-xl border text-sm" />
                <input required type="number" placeholder="Stok" value={pStock} onChange={(e) => setPStock(e.target.value)} className="w-24 px-3.5 py-2.5 rounded-xl border text-sm" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold mb-1">Upload Foto Produk (JPG/PNG) atau pakai default:</label>
                <input type="file" accept="image/*" onChange={(e) => readImageFile(e.target.files?.[0], setPImg)} className="text-xs" />
              </div>
              <textarea required value={pDesc} onChange={(e) => setPDesc(e.target.value)} rows={2} className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border text-sm" />
              <button type="submit" className="sm:col-span-2 py-3 rounded-full bg-[#141414] text-[#F2C811] font-extrabold text-xs uppercase cursor-pointer">
                Simpan &amp; Terbitkan Produk
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {products.map((p) => (
                <div key={p.id} className="rounded-2xl bg-white border p-4 flex gap-4 items-center">
                  <img src={p.image_url} alt={p.name} className="w-16 h-20 object-cover rounded-xl bg-neutral-100" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-mono text-neutral-500">
                      {p.sku} · {p.category}
                    </p>
                    <p className="font-bold text-sm truncate">{p.name}</p>
                    <p className="text-xs font-extrabold text-emerald-700">
                      {fmt(p.price)} · Stok {p.stock}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => setEditProd(p)} title="Edit Produk" className="p-2 text-neutral-500 hover:text-black cursor-pointer">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => deleteProduct(p.id)} title="Hapus Produk" className="p-2 text-neutral-400 hover:text-red-600 cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}


        {tab === 'users' && (
          <div className="rounded-3xl bg-white border p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-extrabold text-lg">Monitoring Akun Pelanggan</h2>
                <p className="text-xs text-neutral-500">Pantau akun terdaftar, status verifikasi OTP email, dan blokir akun mencurigakan.</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-neutral-100 text-xs font-bold">{customers.length} Akun</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-neutral-50 text-neutral-500 uppercase text-[10px]">
                  <tr>
                    <th className="p-3">Nama &amp; Email</th>
                    <th className="p-3">WhatsApp</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-center">Order</th>
                    <th className="p-3 text-right">Aksi Keamanan</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {customers.map((u) => (
                    <tr key={u.id} className={u.is_blocked ? 'bg-red-50/50' : ''}>
                      <td className="p-3">
                        <p className="font-bold text-sm">{u.full_name} {u.role === 'OWNER' && <span className="ml-1 px-1.5 py-0.5 rounded bg-[#181818] text-[#F2C811] text-[9px]">OWNER</span>}</p>
                        <p className="text-neutral-500">{u.email}</p>
                      </td>
                      <td className="p-3 font-mono">{u.phone || '-'}</td>
                      <td className="p-3 space-x-1">
                        {u.email_verified ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                            <CheckCircle2 className="w-3 h-3" /> Terverifikasi
                          </span>
                        ) : (
                          <span className="inline-flex px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">Belum OTP</span>
                        )}
                        {u.is_blocked && (
                          <span className="inline-flex px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold">DIBLOKIR</span>
                        )}
                      </td>
                      <td className="p-3 text-center font-bold">{u.order_count}</td>
                      <td className="p-3 text-right">
                        {u.role !== 'OWNER' ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={async () => {
                                const next = !u.is_blocked;
                                setCustomers((prev) => prev.map((x) => (x.id === u.id ? { ...x, is_blocked: next } : x)));
                                await fetch('/api/owner/users', {
                                  method: 'PATCH',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ id: u.id, is_blocked: next }),
                                });
                                notify(next ? `Akun ${u.full_name} diblokir` : `Blokir ${u.full_name} dibuka`);
                              }}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                                u.is_blocked ? 'bg-emerald-600 text-white' : 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                              }`}
                            >
                              <Ban className="w-3 h-3" /> {u.is_blocked ? 'Buka Blokir' : 'Blokir'}
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                if (!confirm(`Hapus permanen akun ${u.full_name}?`)) return;
                                setCustomers((prev) => prev.filter((x) => x.id !== u.id));
                                await fetch(`/api/owner/users?id=${u.id}`, { method: 'DELETE' });
                                notify(`Akun ${u.full_name} dihapus`);
                              }}
                              className="p-1.5 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                              title="Hapus akun"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10px] text-neutral-400 font-semibold">Dilindungi</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'vouchers' && (
          <div className="space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch('/api/vouchers', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ code: vCode, discountPct: Number(vPct), minOrder: Number(vMin) }),
                });
                const d = await res.json();
                if (!res.ok) { notify(d.error || 'Gagal membuat voucher'); return; }
                setVCode('');
                notify(`Kode promo ${d.voucher.code} berhasil dibuat!`);
                loadAll();
              }}
              className="rounded-3xl bg-white border p-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
            >
              <h2 className="sm:col-span-3 font-extrabold text-lg flex items-center gap-2"><Ticket className="w-5 h-5" /> Buat Kode Promo / Voucher Baru</h2>
              <input required placeholder="Kode (mis. GAJIAN20)" value={vCode} onChange={(e) => setVCode(e.target.value)} className="px-3.5 py-2.5 rounded-xl border text-sm uppercase font-mono" />
              <input required type="number" min={1} max={80} placeholder="Diskon (%)" value={vPct} onChange={(e) => setVPct(e.target.value)} className="px-3.5 py-2.5 rounded-xl border text-sm" />
              <input type="number" min={0} placeholder="Min. Belanja (Rp, 0 = bebas)" value={vMin} onChange={(e) => setVMin(e.target.value)} className="px-3.5 py-2.5 rounded-xl border text-sm" />
              <button type="submit" className="sm:col-span-3 py-3 rounded-full bg-[#141414] text-[#F2C811] text-xs font-extrabold uppercase cursor-pointer">
                Simpan &amp; Aktifkan Kode Promo
              </button>
            </form>

            <div className="rounded-3xl bg-white border p-6 space-y-3">
              <h2 className="font-extrabold text-lg">Daftar Kode Promo Aktif &amp; Nonaktif</h2>
              {!vouchers.length ? (
                <p className="text-xs text-neutral-500">Belum ada voucher tersimpan.</p>
              ) : (
                vouchers.map((v) => (
                  <div key={v.id} className="p-4 rounded-2xl border flex flex-wrap justify-between items-center gap-3 text-xs">
                    <div>
                      <p className="font-mono font-black text-sm">{v.code} · Diskon {v.discount_pct}%</p>
                      <p className="text-neutral-500">Min. Belanja: {Number(v.min_order) > 0 ? fmt(v.min_order) : 'Tanpa minimal'} · Status: <strong>{v.is_active ? 'AKTIF' : 'NONAKTIF'}</strong></p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch('/api/vouchers', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: v.id, isActive: !v.is_active }) });
                          notify(`Voucher ${v.code} ${!v.is_active ? 'diaktifkan' : 'dinonaktifkan'}`);
                          loadAll();
                        }}
                        className="px-3 py-1.5 rounded-lg border font-bold cursor-pointer"
                      >
                        {v.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/vouchers?id=${v.id}`, { method: 'DELETE' });
                          notify(`Voucher ${v.code} dihapus`);
                          loadAll();
                        }}
                        className="p-1.5 text-neutral-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === 'warranty' && (
          <div className="rounded-3xl bg-white border p-6 space-y-3">
            <h2 className="font-extrabold text-lg">Antrean Klaim Lifetime Warranty</h2>
            {!claims.length ? (
              <p className="text-xs text-neutral-500">Belum ada klaim garansi.</p>
            ) : (
              claims.map((c) => (
                <div key={c.id} className="p-4 rounded-2xl border flex flex-wrap justify-between items-center gap-3 text-xs">
                  <div>
                    <p className="font-bold text-sm">
                      {c.claim_number} · {c.product_name}
                    </p>
                    <p className="text-neutral-500">
                      {c.customer_name} — {c.damage_type} · Status: <strong>{c.status}</strong> {c.voucher_code ? `(Voucher: ${c.voucher_code})` : ''}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => updateClaim(c.id, 'repaired')} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer">
                      Selesai Reparasi
                    </button>
                    <button type="button" onClick={() => updateClaim(c.id, 'irreparable_voucher_35')} className="px-3 py-1.5 rounded-lg bg-[#141414] text-[#F2C811] font-bold cursor-pointer">
                      Terbit Voucher 35%
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'b2b' && (
          <div className="rounded-3xl bg-white border p-6 space-y-3">
            <h2 className="font-extrabold text-lg">Permintaan Corporate B2B (RFQ)</h2>
            {!rfqs.length ? (
              <p className="text-xs text-neutral-500">Belum ada pengajuan RFQ.</p>
            ) : (
              rfqs.map((r) => (
                <div key={r.id} className="p-4 rounded-2xl border flex flex-wrap justify-between items-center gap-3 text-xs">
                  <div>
                    <p className="font-bold text-sm">
                      {r.rfq_number} · {r.company_name}
                    </p>
                    <p className="text-neutral-500">
                      {r.product_name || 'Custom Order'} · {r.qty} pcs · Estimasi {fmt(r.total_estimate)} · Status: <strong className="uppercase">{r.status}</strong>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => updateRfq(r.id, 'approved')} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer">
                      Setujui
                    </button>
                    <button type="button" onClick={() => updateRfq(r.id, 'in_production')} className="px-3 py-1.5 rounded-lg bg-[#141414] text-[#F2C811] font-bold cursor-pointer">
                      Produksi
                    </button>
                    <button type="button" onClick={() => updateRfq(r.id, 'completed')} className="px-3 py-1.5 rounded-lg bg-neutral-200 font-bold cursor-pointer">
                      Selesai
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'settings' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <form onSubmit={handleSaveSettings} className="rounded-3xl bg-white border p-6 space-y-4">
              <h2 className="font-extrabold text-lg">Rekening &amp; QRIS Toko</h2>
              <p className="text-xs text-neutral-500">Informasi ini otomatis tampil di halaman Checkout dan tombol Chat WA Admin.</p>
              <div>
                <label className="block text-xs font-bold mb-1">Nama Bank</label>
                <input value={bankName} onChange={(e) => setBankName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Nomor Rekening</label>
                <input value={bankAccount} onChange={(e) => setBankAccount(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Atas Nama</label>
                <input value={bankHolder} onChange={(e) => setBankHolder(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Teks Bar Promo Paling Atas (opsional)</label>
                <input value={promoBarText} onChange={(e) => setPromoBarText(e.target.value)} placeholder="Contoh: PROMO GAJIAN · DISKON 20% KODE GAJIAN20" className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">WhatsApp Admin (format 628xxx)</label>
                <input value={waAdmin} onChange={(e) => setWaAdmin(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Upload Gambar QRIS Resmi Toko (JPG/PNG)</label>
                <input type="file" accept="image/*" onChange={(e) => readImageFile(e.target.files?.[0], setQrisImg)} className="text-xs" />
                {qrisImg && <img src={qrisImg} alt="QRIS Toko" className="mt-3 w-36 h-36 object-contain rounded-xl border p-1" />}
              </div>
              <button type="submit" className="w-full py-3 rounded-full bg-[#141414] text-[#F2C811] font-extrabold text-xs uppercase cursor-pointer">
                Simpan Pengaturan Pembayaran
              </button>
            </form>


            <div className="md:col-span-2 rounded-3xl bg-white border p-6 space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <div>
                  <h2 className="font-extrabold text-lg">Foto Banner Utama (Hero Beranda)</h2>
                  <p className="text-xs text-neutral-500">Ganti foto slide Beranda dengan foto asli produk/modelmu sendiri (format JPG/PNG lanskap) lalu klik Simpan Pengaturan.</p>
                </div>
                <button type="button" onClick={() => { void handleSaveSettings(); }} className="px-5 py-2.5 rounded-full bg-[#141414] text-[#F2C811] text-xs font-extrabold uppercase cursor-pointer">
                  Simpan Banner
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { label: 'Banner Slide 1', val: heroSlide1, set: setHeroSlide1, fallback: '/images/hero-trail.jpg' },
                  { label: 'Banner Slide 2', val: heroSlide2, set: setHeroSlide2, fallback: '/images/hero-camp.jpg' },
                  { label: 'Banner Slide 3', val: heroSlide3, set: setHeroSlide3, fallback: '/images/hero-editorial.jpg' },
                ].map((b) => (
                  <div key={b.label} className="p-3 rounded-2xl border bg-neutral-50 space-y-2">
                    <p className="text-xs font-bold">{b.label}</p>
                    <img src={b.val || b.fallback} alt={b.label} className="w-full h-28 object-cover rounded-xl border" />
                    <input type="file" accept="image/*" onChange={(e) => readImageFile(e.target.files?.[0], b.set)} className="text-[11px] w-full" />
                    {b.val && (
                      <button type="button" onClick={() => b.set('')} className="text-[11px] text-red-600 font-bold underline cursor-pointer">
                        Reset ke Default
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleChangePassword} className="rounded-3xl bg-white border p-6 space-y-4 h-fit">
              <h2 className="font-extrabold text-lg flex items-center gap-2">
                <KeyRound className="w-5 h-5" /> Ganti Password Owner
              </h2>
              <p className="text-xs text-neutral-500">Ubah password login Owner kapan saja agar akun tokomu tetap aman dan mudah kamu ingat.</p>
              <div>
                <label className="block text-xs font-bold mb-1">Password Saat Ini</label>
                <input required type="password" value={curPass} onChange={(e) => setCurPass(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Password Baru (min. 6 karakter)</label>
                <input required type="password" minLength={6} value={newPass} onChange={(e) => setNewPass(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
              </div>
              <button type="submit" className="w-full py-3 rounded-full bg-[#F2C811] text-black font-extrabold text-xs uppercase cursor-pointer">
                Perbarui Password Owner
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Edit Product Modal */}
      {editProd && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleSaveEditProduct} className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-lg">Edit Produk</h3>
              <button type="button" onClick={() => setEditProd(null)} className="p-1 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Nama Produk</label>
              <input required value={editProd.name} onChange={(e) => setEditProd({ ...editProd, name: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Harga (Rp)</label>
                <input required type="number" value={editProd.price} onChange={(e) => setEditProd({ ...editProd, price: Number(e.target.value) })} className="w-full px-3.5 py-2 rounded-xl border text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Stok</label>
                <input required type="number" value={editProd.stock} onChange={(e) => setEditProd({ ...editProd, stock: Number(e.target.value) })} className="w-full px-3.5 py-2 rounded-xl border text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Deskripsi</label>
              <textarea rows={3} value={editProd.description || ''} onChange={(e) => setEditProd({ ...editProd, description: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Ganti Foto Produk (opsional)</label>
              <input type="file" accept="image/*" onChange={(e) => readImageFile(e.target.files?.[0], (url) => setEditProd({ ...editProd, image_url: url }))} className="text-xs" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditProd(null)} className="px-4 py-2 rounded-full border text-xs font-bold cursor-pointer">Batal</button>
              <button type="submit" className="px-6 py-2 rounded-full bg-[#141414] text-[#F2C811] text-xs font-extrabold uppercase cursor-pointer">Simpan Perubahan</button>
            </div>
          </form>
        </div>
      )}

      {/* Payment Proof Modal */}
      {proofModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setProofModal(null)}>
          <div className="bg-white rounded-3xl max-w-md w-full p-5 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-sm">Bukti Transfer · {proofModal.orderNo}</h3>
              <button type="button" onClick={() => setProofModal(null)} className="p-1 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <img src={proofModal.url} alt="Bukti Transfer" className="w-full max-h-[65vh] object-contain rounded-2xl border bg-neutral-50" />
          </div>
        </div>
      )}


      {/* Detail Pesanan, Alamat & Cetak Label Pengiriman */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setSelectedOrder(null)}>
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-neutral-500 font-bold">Label &amp; Detail Pengiriman</p>
                <h3 className="font-mono font-black text-base">{selectedOrder.order_number}</h3>
              </div>
              <button type="button" onClick={() => setSelectedOrder(null)} className="p-1 cursor-pointer print:hidden"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-4 rounded-2xl bg-neutral-50 border space-y-1.5 text-xs">
              <div className="flex justify-between items-start gap-2">
                <div>
                  <p className="text-[10px] uppercase font-bold text-neutral-500">Penerima</p>
                  <p className="font-extrabold text-sm">{selectedOrder.customer_name}</p>
                  <p className="text-neutral-600">WA: {selectedOrder.customer_phone || '-'} · {selectedOrder.customer_email || '-'}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const txt = `${selectedOrder.customer_name}\nHP/WA: ${selectedOrder.customer_phone || '-'}\nAlamat: ${selectedOrder.shipping_address || '-'}\nKurir: ${selectedOrder.courier || '-'}`;
                    navigator.clipboard.writeText(txt).catch(() => {});
                    notify('Alamat pengiriman berhasil disalin!');
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border font-bold text-[11px] cursor-pointer shrink-0 print:hidden"
                >
                  <Copy className="w-3 h-3" /> Salin Alamat
                </button>
              </div>
              <p className="pt-2 border-t text-neutral-800 leading-relaxed">
                <strong>Alamat Lengkap:</strong> {selectedOrder.shipping_address || '-'}
              </p>
              <p><strong>Kurir:</strong> {selectedOrder.courier || 'JNE Regular'}</p>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-extrabold uppercase text-[11px] text-neutral-500">Barang yang Harus Dikemas:</p>
              <div className="divide-y rounded-2xl border bg-white">
                {(selectedOrder.items_json || []).map((it, idx) => (
                  <div key={idx} className="p-3 flex justify-between items-center">
                    <div>
                      <p className="font-bold">{it.name}</p>
                      <p className="text-neutral-500">Ukuran: <strong>{it.size}</strong> · Qty: <strong>{it.qty}</strong></p>
                    </div>
                    <p className="font-bold">{fmt(it.price * it.qty)}</p>
                  </div>
                ))}
              </div>
              <p className="text-right font-extrabold text-sm">Total Tagihan: {fmt(selectedOrder.grand_total)}</p>
            </div>

            <div className="p-4 rounded-2xl bg-[#FEF9DB] border border-[#F2C811] space-y-2 text-xs print:hidden">
              <label className="block font-extrabold">Input Nomor Resi (dari JNE / SiCepat / J&amp;T atau Demo):</label>
              <input
                value={customResi}
                onChange={(e) => setCustomResi(e.target.value)}
                placeholder="Contoh: JP1234567890"
                className="w-full px-3 py-2 rounded-xl border bg-white font-mono text-sm uppercase"
              />
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={async () => {
                    await updateOrder(selectedOrder.id, 'shipped', undefined, customResi.trim());
                    setSelectedOrder(null);
                  }}
                  className="flex-1 py-2.5 rounded-full bg-[#141414] text-[#F2C811] font-extrabold text-xs uppercase cursor-pointer"
                >
                  Simpan Resi &amp; Tandai Dikirim
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border font-bold text-xs cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Cetak Label
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="fixed bottom-5 right-5 z-50 bg-[#141414] text-[#F2C811] px-4 py-3 rounded-2xl text-xs font-bold shadow-xl">{toast}</div>}
    </main>
  );
}
