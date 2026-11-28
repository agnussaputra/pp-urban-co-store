'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setError(data.error || 'Login gagal'); return; }
    router.push(data.user.role === 'OWNER' ? '/owner' : '/account');
    router.refresh();
  };

  return (
    <main className="max-w-md mx-auto px-4 py-16">
      <div className="rounded-3xl bg-white border p-8 shadow-xs">
        <h1 className="text-2xl font-extrabold">Masuk ke P&amp;P Urban Co.</h1>
        <p className="text-xs text-neutral-500 mt-1">Gunakan akun Pelanggan atau akun Owner untuk masuk.</p>
        {error && <div className="mt-4 p-3 rounded-xl bg-red-50 text-red-700 text-xs font-semibold">{error}</div>}
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div><label className="block text-xs font-bold mb-1">Email</label><input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" /></div>
          <div><label className="block text-xs font-bold mb-1">Kata Sandi</label><input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" /></div>
          <button disabled={loading} type="submit" className="w-full py-3.5 rounded-full bg-[#141414] text-[#F2C811] font-extrabold text-xs uppercase cursor-pointer">
            {loading ? 'Memeriksa...' : 'Masuk'}
          </button>
        </form>
        <p className="text-xs text-center text-neutral-500 mt-6">
          Belum punya akun? <Link href="/register" className="font-bold text-black underline">Daftar sekarang</Link>
        </p>
      </div>
    </main>
  );
}
