'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff } from 'lucide-react';
import SocialLoginButtons from '@/components/SocialLoginButtons';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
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
    if (!res.ok) {
      setError(data.error || 'Login gagal');
      return;
    }
    window.location.href = data.user.role === 'OWNER' ? '/owner' : '/account';
  };

  return (
    <main className="max-w-md mx-auto px-4 py-16">
      <div className="rounded-3xl bg-white border p-8 shadow-xs">
        <h1 className="text-2xl font-extrabold">Masuk ke PNP Urban Co.</h1>
        <p className="text-xs text-neutral-500 mt-1">Gunakan akun Pelanggan atau akun Owner untuk masuk.</p>
        <SocialLoginButtons mode="login" />
        {error && <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-700 text-xs font-semibold">{error}</div>}
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1">Email</label>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold">Kata Sandi</label>
              <Link href="/forgot-password" className="text-xs font-semibold text-neutral-600 hover:text-black underline">
                Lupa kata sandi?
              </Link>
            </div>
            <div className="relative">
              <input
                required
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-3.5 pr-11 py-2.5 rounded-xl border text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-black cursor-pointer"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <button disabled={loading} type="submit" className="w-full py-3.5 rounded-full bg-[#141414] text-[#F2C811] font-extrabold text-xs uppercase cursor-pointer">
            {loading ? 'Memeriksa...' : 'Masuk'}
          </button>
        </form>
        <p className="text-xs text-center text-neutral-500 mt-6">
          Belum punya akun?{' '}
          <Link href="/register" className="font-bold text-black underline">
            Daftar sekarang
          </Link>
        </p>
      </div>
    </main>
  );
}
