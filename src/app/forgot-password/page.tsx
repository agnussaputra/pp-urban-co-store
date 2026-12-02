'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, CheckCircle2, MailCheck, ShieldCheck } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [website, setWebsite] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [otpSent, setOtpSent] = useState(false);
  const [otpInfo, setOtpInfo] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [sendingOtp, setSendingOtp] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const requestOtp = async () => {
    setError('');
    setOtpInfo('');
    setDevOtp('');
    if (!email.trim() || !email.includes('@')) {
      setError('Masukkan alamat email terdaftar yang valid.');
      return;
    }
    setSendingOtp(true);
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, purpose: 'reset', website }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal mengirim kode OTP.');
      } else {
        setOtpSent(true);
        setOtpInfo(data.message || 'Kode OTP reset sandi telah dikirim.');
        if (data.devOtp) setDevOtp(data.devOtp);
      }
    } catch {
      setError('Gangguan koneksi saat mengirim OTP.');
    } finally {
      setSendingOtp(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otpCode, newPassword, website }),
      });
      const data = await res.json();
      setLoading(false);
      if (!res.ok) {
        setError(data.error || 'Gagal mereset kata sandi');
        return;
      }
      setDone(true);
    } catch {
      setError('Terjadi gangguan koneksi.');
      setLoading(false);
    }
  };

  return (
    <main className="max-w-md mx-auto px-4 py-14">
      <div className="rounded-3xl bg-white border p-7 sm:p-8 shadow-xs">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF9DB] text-[#92400E] text-[10px] font-extrabold uppercase tracking-wider mb-3">
          <ShieldCheck className="w-3.5 h-3.5" /> Keamanan OTP Email
        </div>
        <h1 className="text-2xl font-extrabold">Reset Kata Sandi</h1>
        <p className="text-xs text-neutral-500 mt-1">
          Kirim kode OTP 6 digit ke email terdaftar untuk membuat kata sandi baru secara aman.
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
            {otpInfo && (
              <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold space-y-1">
                <div className="flex items-center gap-1.5">
                  <MailCheck className="w-4 h-4 shrink-0" />
                  <span>{otpInfo}</span>
                </div>
                {devOtp && (
                  <p className="font-mono text-sm font-black text-[#181818] pt-1">
                    Kode OTP Demo: {devOtp}
                  </p>
                )}
              </div>
            )}

            <form onSubmit={submit} className="mt-5 space-y-4">
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              <div>
                <label className="block text-xs font-bold mb-1">Email Terdaftar</label>
                <div className="flex gap-2">
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="flex-1 px-3.5 py-2.5 rounded-xl border text-sm min-w-0"
                  />
                  <button
                    type="button"
                    disabled={sendingOtp}
                    onClick={requestOtp}
                    className="px-3.5 py-2.5 rounded-xl bg-[#181818] hover:bg-neutral-800 text-[#F2C811] text-[11px] font-extrabold whitespace-nowrap cursor-pointer disabled:opacity-50"
                  >
                    {sendingOtp ? 'Mengirim...' : otpSent ? 'Kirim Ulang' : 'Kirim OTP'}
                  </button>
                </div>
              </div>

              {otpSent && (
                <>
                  <div>
                    <label className="block text-xs font-bold mb-1">Kode OTP 6 Digit</label>
                    <input
                      required
                      maxLength={6}
                      inputMode="numeric"
                      placeholder="Masukkan 6 digit kode OTP"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#181818] bg-[#FAF9F6] font-mono text-base font-black tracking-[0.35em] text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Kata Sandi Baru (min. 8 karakter, huruf + angka)</label>
                    <div className="relative">
                      <input
                        required
                        minLength={8}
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
                </>
              )}

              <button
                disabled={loading || !otpSent || otpCode.length !== 6}
                type="submit"
                className="w-full py-3.5 rounded-full bg-[#141414] text-[#F2C811] font-extrabold text-xs uppercase cursor-pointer disabled:opacity-45"
              >
                {loading ? 'Memproses...' : otpSent ? 'Simpan Kata Sandi Baru' : 'Klik "Kirim OTP" Dahulu'}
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
