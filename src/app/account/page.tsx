'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ fullName: string; email: string; role: string } | null>(null);
  const [orders, setOrders] = useState<Array<{ id: string; order_number: string; grand_total: number; order_status: string; tracking_number?: string }>>([]);

  useEffect(() => {
    fetch('/api/auth/me').then((r) => r.json()).then((d) => {
      if (!d.user) router.push('/login');
      else {
        setUser(d.user);
        fetch('/api/orders').then((r) => r.json()).then((o) => setOrders(o.orders || []));
      }
    });
  }, [router]);

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  };

  if (!user) return <div className="p-16 text-center text-sm text-neutral-500">Memuat akun...</div>;

  return (
    <main className="max-w-5xl mx-auto px-4 py-12 space-y-6">
      <div className="rounded-3xl bg-[#141414] text-white p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="px-3 py-1 rounded-full bg-[#F2C811] text-black text-[11px] font-extrabold">{user.role}</span>
          <h1 className="text-2xl font-extrabold mt-2">Halo, {user.fullName}</h1>
          <p className="text-xs text-neutral-400">{user.email}</p>
        </div>
        <div className="flex gap-3">
          {user.role === 'OWNER' && <Link href="/owner" className="px-5 py-2.5 rounded-full bg-[#F2C811] text-black text-xs font-extrabold">Buka Owner Panel</Link>}
          <button type="button" onClick={logout} className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer">Keluar</button>
        </div>
      </div>

      <div className="rounded-3xl bg-white border p-6">
        <h2 className="font-extrabold text-lg mb-4">Riwayat Pesanan Saya</h2>
        {!orders.length ? (
          <p className="text-sm text-neutral-500">Belum ada pesanan. <Link href="/collections" className="underline font-bold text-black">Mulai belanja →</Link></p>
        ) : (
          <div className="space-y-3">
            {orders.map((o) => (
              <div key={o.id} className="p-4 rounded-2xl border flex flex-wrap justify-between items-center gap-2 text-xs">
                <div>
                  <p className="font-mono font-bold text-sm">{o.order_number}</p>
                  <p className="text-neutral-500">Resi: {o.tracking_number || 'Menunggu pengiriman'}</p>
                </div>
                <div className="text-right">
                  <p className="font-extrabold text-sm">Rp {Math.round(Number(o.grand_total)).toLocaleString('id-ID')}</p>
                  <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-[#FEF9DB] text-[#92400E] font-bold uppercase">{o.order_status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
