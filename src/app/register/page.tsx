'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, MailCheck, ShieldCheck } from 'lucide-react';
import SocialLoginButtons from '@/components/SocialLoginButtons';

function getPasswordStrength(pw: string): { label: string; color: string; pct: number } {
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Za-z]/.test(pw) && /[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) score += 1;
  if (score <= 1) return { label: 'Lemah', color: 'bg-red-500', pct: 33 };
  if (score === 2) return { label: 'Sedang', color: 'bg-amber-500', pct: 66 };
  return { label: 'Kuat', color: 'bg-emerald-600', pct: 100 };
}

export default function RegisterPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [website, setWebsite] = useState(''); // anti-bot honeypot
  const [showPass, setShowPass] = useState(false);

  const [otpSent, setOtpSent] = useState(false);
  const [otpInfo, setOtpInfo] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [sendingOtp, setSendingOtp] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const strength = getPasswordStrength(password);

  const requestOtp = async () => {
    setError('');
    setOtpInfo('');
    setDevOtp('');
    if (!email.trim() || !email.includes('@')) {
      setError('Masukkan alamat email yang valid terlebih dahulu.');
      return;
    }
    setSendingOtp(true);
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, purpose: 'register', website }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal mengirim kode OTP.');
      } else {
        setOtpSent(true);
        setOtpInfo(data.message || 'Kode OTP telah dikirim ke emailmu.');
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
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, phone, password, otpCode, website }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Pendaftaran gagal');
        setLoading(false);
        return;
      }
      window.location.href = '/account';
    } catch {
      setError('Terjadi gangguan koneksi.');
      setLoading(false);
    }
  };

  return (
    <main className="max-w-md mx-auto px-4 py-14">
      <div className="rounded-3xl bg-white border p-7 sm:p-8 shadow-xs">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF9DB] text-[#92400E] text-[10px] font-extrabold uppercase tracking-wider mb-3">
          <ShieldCheck className="w-3.5 h-3.5" /> Terverifikasi OTP Email
        </div>
        <h1 className="text-2xl font-extrabold">Daftar Akun Baru</h1>
        <p className="text-xs text-neutral-500 mt-1">
          Verifikasi email 6 digit melindungi akunmu dari penyusup &amp; spam.
        </p>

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

        <SocialLoginButtons mode="register" />
        <form onSubmit={submit} className="mt-5 space-y-4">
          {/* Hidden Honeypot Anti-Bot */}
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
            <label className="block text-xs font-bold mb-1">Nama Lengkap</label>
            <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Email Aktif</label>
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
            <div>
              <label className="block text-xs font-bold mb-1">Kode OTP 6 Digit (dari Email)</label>
              <input
                required
                maxLength={6}
                inputMode="numeric"
                placeholder="000000"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#181818] bg-[#FAF9F6] font-mono text-base font-black tracking-[0.35em] text-center"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold mb-1">Nomor WhatsApp</label>
            <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0812..." className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Kata Sandi (min. 8 karakter, huruf + angka)</label>
            <div className="relative">
              <input
                required
                minLength={8}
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
            {password.length > 0 && (
              <div className="mt-2 space-y-1">
                <div className="h-1.5 w-full rounded-full bg-neutral-200 overflow-hidden">
                  <div className={`h-full transition-all ${strength.color}`} style={{ width: `${strength.pct}%` }} />
                </div>
                <p className="text-[10px] font-bold text-neutral-500">
                  Kekuatan sandi: <span className="text-[#181818]">{strength.label}</span>
                </p>
              </div>
            )}
          </div>

          <button
            disabled={loading || !otpSent || otpCode.length !== 6}
            type="submit"
            className="w-full py-3.5 rounded-full bg-[#141414] text-[#F2C811] font-extrabold text-xs uppercase cursor-pointer disabled:opacity-45"
          >
            {loading ? 'Memverifikasi & Mendaftar...' : otpSent ? 'Verifikasi & Daftar Akun' : 'Klik "Kirim OTP" Dahulu'}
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
