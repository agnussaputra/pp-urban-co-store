'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Package, Heart, KeyRound, Award, FileText, MapPin, Trash2 } from 'lucide-react';
import { useWishlistStore } from '@/store/wishlistStore';

export default function AccountPage() {
  const router = useRouter();
  const [tab, setTab] = useState<'orders' | 'addresses' | 'wishlist' | 'security'>('orders');
  const [addresses, setAddresses] = useState<Array<{ id: string; label: string; recipient_name: string; phone: string; full_address: string; is_primary: boolean }>>([]);
  const [aLabel, setALabel] = useState('Rumah');
  const [aName, setAName] = useState('');
  const [aPhone, setAPhone] = useState('');
  const [aFull, setAFull] = useState('');
  const [aMsg, setAMsg] = useState('');
  const [user, setUser] = useState<{ fullName: string; email: string; role: string } | null>(null);
  const [orders, setOrders] = useState<Array<{ id: string; order_number: string; grand_total: number; order_status: string; payment_status: string; tracking_number?: string }>>([]);
  const wishItems = useWishlistStore((s) => s.items);
  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (!d.user) router.push('/login');
        else {
          setUser(d.user);
          setAName(d.user.fullName || '');
          fetch('/api/orders')
            .then((r) => r.json())
            .then((o) => setOrders(o.orders || []));
          fetch('/api/addresses')
            .then((r) => r.json())
            .then((a) => setAddresses(a.addresses || []));
        }
      });
  }, [router]);

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/';
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    const res = await fetch('/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword: curPass, newPassword: newPass }),
    });
    const d = await res.json();
    if (!res.ok) setMsg(d.error || 'Gagal mengganti kata sandi');
    else {
      setCurPass('');
      setNewPass('');
      setMsg('Kata sandi berhasil diperbarui!');
    }
  };

  if (!user) return <div className="p-16 text-center text-sm text-neutral-500">Memuat akun...</div>;

  // Calculate P&P Trail Club Loyalty Points (1 point per Rp 1.000 spent)
  const totalSpent = orders.reduce((a, b) => a + Number(b.grand_total || 0), 0);
  const points = Math.floor(totalSpent / 1000);
  const tier = points >= 3000 ? 'SUMMIT VIP' : points >= 1000 ? 'TRAILBLAZER' : 'EXPLORER';
  const nextTarget = points >= 3000 ? 3000 : points >= 1000 ? 3000 : 1000;
  const pct = Math.min(100, Math.round((points / nextTarget) * 100));

  return (
    <main className="max-w-5xl mx-auto px-4 py-12 space-y-6">
      {/* Header Profil + Kartu P&P Trail Club */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-3xl bg-[#181818] text-white p-7 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="px-3 py-1 rounded-full bg-[#F2C811] text-black text-[10px] font-extrabold uppercase">{user.role}</span>
              <h1 className="font-serif text-2xl sm:text-3xl font-semibold mt-2">Halo, {user.fullName}</h1>
              <p className="text-xs text-neutral-400">{user.email}</p>
            </div>
            <div className="flex gap-2">
              {user.role === 'OWNER' && (
                <Link href="/owner" className="px-4 py-2 rounded-full bg-[#F2C811] text-black text-xs font-extrabold">
                  Owner Panel
                </Link>
              )}
              <button type="button" onClick={logout} className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer">
                Keluar
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-[#232323] to-[#111111] border border-[#F2C811]/40 text-white p-6 space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#F2C811]">
              <Award className="w-4 h-4" /> P&amp;P Trail Club
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#F2C811]/20 text-[#F2C811] text-[10px] font-extrabold">{tier}</span>
          </div>
          <div>
            <p className="text-3xl font-black">{points.toLocaleString('id-ID')} <span className="text-xs font-semibold text-neutral-400">poin</span></p>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              {points >= 3000 ? 'Level tertinggi tercapai! Nikmati kode VIP LINKED15.' : `${(nextTarget - points).toLocaleString('id-ID')} poin lagi menuju level berikutnya`}
            </p>
          </div>
          <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
            <div className="h-full rounded-full bg-[#F2C811]" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { k: 'orders', label: `Pesanan Saya (${orders.length})`, icon: <Package className="w-4 h-4" /> },
          { k: 'addresses', label: `Buku Alamat (${addresses.length})`, icon: <MapPin className="w-4 h-4" /> },
          { k: 'wishlist', label: `Favorit (${wishItems.length})`, icon: <Heart className="w-4 h-4" /> },
          { k: 'security', label: 'Ganti Kata Sandi', icon: <KeyRound className="w-4 h-4" /> },
        ].map((t) => (
          <button
            key={t.k}
            type="button"
            onClick={() => setTab(t.k as 'orders' | 'addresses' | 'wishlist' | 'security')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-extrabold cursor-pointer ${
              tab === t.k ? 'bg-[#181818] text-[#F2C811]' : 'bg-white border'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        <div className="rounded-3xl bg-white border p-6">
          <h2 className="font-extrabold text-lg mb-4">Riwayat Pesanan Saya</h2>
          {!orders.length ? (
            <p className="text-sm text-neutral-500">
              Belum ada pesanan.{' '}
              <Link href="/collections" className="underline font-bold text-black">
                Mulai belanja →
              </Link>
            </p>
          ) : (
            <div className="space-y-3">
              {orders.map((o) => (
                <div key={o.id} className="p-4 rounded-2xl border flex flex-wrap justify-between items-center gap-3 text-xs">
                  <div>
                    <p className="font-mono font-bold text-sm">{o.order_number}</p>
                    <p className="text-neutral-500">Resi: {o.tracking_number || 'Menunggu pengiriman'}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="text-right">
                      <p className="font-extrabold text-sm">Rp {Math.round(Number(o.grand_total)).toLocaleString('id-ID')}</p>
                      <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-[#FEF9DB] text-[#92400E] font-bold uppercase">{o.order_status}</span>
                    </div>
                    <Link href={`/invoice/${o.order_number}`} className="inline-flex items-center gap-1 px-3 py-2 rounded-full border bg-white hover:bg-neutral-50 font-bold">
                      <FileText className="w-3.5 h-3.5" /> Invoice
                    </Link>
                    <Link href={`/track?order=${o.order_number}`} className="px-3.5 py-2 rounded-full bg-[#181818] text-[#F2C811] font-bold">
                      Lacak →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}


      {tab === 'addresses' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-3xl bg-white border p-6 space-y-4">
            <h2 className="font-extrabold text-lg">Buku Alamat Saya</h2>
            {!addresses.length ? (
              <p className="text-xs text-neutral-500">Belum ada alamat tersimpan. Tambahkan alamat utama di sebelah kanan agar checkout berikutnya otomatis terisi.</p>
            ) : (
              <div className="space-y-3">
                {addresses.map((a) => (
                  <div key={a.id} className={`p-4 rounded-2xl border text-xs space-y-1.5 ${a.is_primary ? 'bg-[#FEF9DB]/60 border-[#F2C811]' : 'bg-white'}`}>
                    <div className="flex justify-between items-center gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-sm">{a.label}</span>
                        {a.is_primary && <span className="px-2 py-0.5 rounded bg-[#181818] text-[#F2C811] text-[10px] font-extrabold">ALAMAT UTAMA</span>}
                      </div>
                      <div className="flex items-center gap-2">
                        {!a.is_primary && (
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch('/api/addresses', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: a.id }) });
                              const r = await fetch('/api/addresses').then((x) => x.json());
                              setAddresses(r.addresses || []);
                            }}
                            className="px-2.5 py-1 rounded-lg border bg-white font-bold cursor-pointer"
                          >
                            Jadikan Utama
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/addresses?id=${a.id}`, { method: 'DELETE' });
                            const r = await fetch('/api/addresses').then((x) => x.json());
                            setAddresses(r.addresses || []);
                          }}
                          className="p-1 text-neutral-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="font-bold">{a.recipient_name} · {a.phone}</p>
                    <p className="text-neutral-600 leading-relaxed">{a.full_address}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setAMsg('');
              const res = await fetch('/api/addresses', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ label: aLabel, recipientName: aName, phone: aPhone, fullAddress: aFull, isPrimary: addresses.length === 0 }),
              });
              const d = await res.json();
              if (!res.ok) { setAMsg(d.error || 'Gagal menyimpan alamat'); return; }
              setAFull('');
              setAMsg('Alamat baru berhasil disimpan!');
              const r = await fetch('/api/addresses').then((x) => x.json());
              setAddresses(r.addresses || []);
            }}
            className="lg:col-span-5 rounded-3xl bg-white border p-6 space-y-3 h-fit"
          >
            <h3 className="font-extrabold text-base">Tambah Alamat Baru</h3>
            {aMsg && <p className="text-xs font-bold text-emerald-700">{aMsg}</p>}
            <select value={aLabel} onChange={(e) => setALabel(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border text-xs bg-white font-bold">
              <option>Rumah</option>
              <option>Kantor</option>
              <option>Kos</option>
              <option>Alamat Lainnya</option>
            </select>
            <input required placeholder="Nama Penerima" value={aName} onChange={(e) => setAName(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border text-xs" />
            <input required placeholder="Nomor WhatsApp (08xxx)" value={aPhone} onChange={(e) => setAPhone(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border text-xs" />
            <textarea required rows={3} placeholder="Alamat lengkap (Jalan, RT/RW, Kel, Kec, Kota, Kode Pos)" value={aFull} onChange={(e) => setAFull(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border text-xs" />
            <button type="submit" className="w-full py-2.5 rounded-full bg-[#181818] text-[#F2C811] text-xs font-extrabold uppercase cursor-pointer">
              Simpan Alamat
            </button>
          </form>
        </div>
      )}

      {tab === 'wishlist' && (
        <div className="rounded-3xl bg-white border p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-extrabold text-lg">Produk Favorit Tersimpan</h2>
            <Link href="/wishlist" className="text-xs font-bold underline">Buka Halaman Favorit →</Link>
          </div>
          {!wishItems.length ? (
            <p className="text-xs text-neutral-500">Belum ada produk favorit tersimpan.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {wishItems.map((w) => (
                <Link key={w.productId} href={`/products/${w.slug}`} className="p-3 rounded-2xl border flex gap-3 items-center hover:bg-neutral-50">
                  <img src={w.imageUrl} alt={w.name} className="w-14 h-16 object-cover rounded-xl" />
                  <div>
                    <p className="font-bold text-xs">{w.name}</p>
                    <p className="text-xs font-extrabold text-emerald-700 mt-0.5">Rp {Math.round(w.price).toLocaleString('id-ID')}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'security' && (
        <form onSubmit={changePassword} className="rounded-3xl bg-white border p-6 max-w-md space-y-4">
          <h2 className="font-extrabold text-lg">Ganti Kata Sandi</h2>
          {msg && <p className="text-xs font-bold text-emerald-700">{msg}</p>}
          <div>
            <label className="block text-xs font-bold mb-1">Kata Sandi Saat Ini</label>
            <input required type="password" value={curPass} onChange={(e) => setCurPass(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Kata Sandi Baru (min. 6 karakter)</label>
            <input required minLength={6} type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
          </div>
          <button type="submit" className="w-full py-3 rounded-full bg-[#181818] text-[#F2C811] text-xs font-extrabold uppercase cursor-pointer">
            Simpan Kata Sandi Baru
          </button>
        </form>
      )}
    </main>
  );
}
