'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName, email, phone, password }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || 'Pendaftaran gagal');
      return;
    }
    router.push('/account');
    router.refresh();
  };

  return (
    <main className="max-w-md mx-auto px-4 py-16">
      <div className="rounded-3xl bg-white border p-8 shadow-xs">
        <h1 className="text-2xl font-extrabold">Daftar Akun Baru</h1>
        <p className="text-xs text-neutral-500 mt-1">Simpan riwayat belanja, lacak paket, dan ajukan Lifetime Warranty.</p>
        {error && <div className="mt-4 p-3 rounded-xl bg-red-50 text-red-700 text-xs font-semibold">{error}</div>}
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1">Nama Lengkap</label>
            <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Email</label>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Nomor WhatsApp</label>
            <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0812..." className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Kata Sandi (min. 6 karakter)</label>
            <div className="relative">
              <input
                required
                minLength={6}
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
            {loading ? 'Mendaftar...' : 'Daftar Akun'}
          </button>
        </form>
        <p className="text-xs text-center text-neutral-500 mt-6">
          Sudah punya akun?{' '}
          <Link href="/login" className="font-bold text-black underline">
            Masuk
          </Link>
        </p>
      </div>
    </main>
  );
}
