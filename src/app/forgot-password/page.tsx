'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, CheckCircle2 } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, phone, newPassword }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || 'Gagal mereset kata sandi');
      return;
    }
    setDone(true);
  };

  return (
    <main className="max-w-md mx-auto px-4 py-16">
      <div className="rounded-3xl bg-white border p-8 shadow-xs">
        <h1 className="text-2xl font-extrabold">Reset Kata Sandi</h1>
        <p className="text-xs text-neutral-500 mt-1">
          Verifikasi email dan nomor WhatsApp yang terdaftar untuk membuat kata sandi baru.
        </p>

        {done ? (
          <div className="mt-6 p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
            <p className="text-sm font-extrabold text-emerald-900">Kata Sandi Berhasil Diubah!</p>
            <p className="text-xs text-emerald-800">Sekarang kamu bisa masuk menggunakan kata sandi barumu.</p>
            <Link href="/login" className="inline-block px-6 py-2.5 rounded-full bg-[#141414] text-[#F2C811] text-xs font-extrabold uppercase">
              Ke Halaman Login →
            </Link>
          </div>
        ) : (
          <>
            {error && <div className="mt-4 p-3 rounded-xl bg-red-50 text-red-700 text-xs font-semibold">{error}</div>}
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1">Email Terdaftar</label>
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Nomor WhatsApp Terdaftar</label>
                <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0812..." className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Kata Sandi Baru (min. 6 karakter)</label>
                <div className="relative">
                  <input
                    required
                    minLength={6}
                    type={showPass ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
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
                {loading ? 'Memproses...' : 'Simpan Kata Sandi Baru'}
              </button>
            </form>
            <p className="text-xs text-center text-neutral-500 mt-6">
              Ingat kata sandimu?{' '}
              <Link href="/login" className="font-bold text-black underline">
                Kembali ke Login
              </Link>
            </p>
          </>
        )}
      </div>
    </main>
  );
}
