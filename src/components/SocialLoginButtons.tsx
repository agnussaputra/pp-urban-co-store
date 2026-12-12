'use client';
import React, { useEffect, useState } from 'react';

interface Props {
  mode?: 'login' | 'register';
}

interface ProviderStatus {
  google: boolean;
  github: boolean;
  facebook: boolean;
}

const ERROR_MESSAGES: Record<string, (prov: string) => string> = {
  not_configured: (prov) =>
    `Login via ${prov} belum diaktifkan di server Vercel. Tambahkan Client ID & Client Secret ${prov} di Environment Variables Vercel.`,
  cancelled: (prov) => `Login dengan ${prov} dibatalkan.`,
  blocked: () => 'Akun ini telah dinonaktifkan oleh Owner. Hubungi Admin jika ini kesalahan.',
  invalid_state: (prov) => `Sesi keamanan ${prov} kedaluwarsa. Silakan coba klik ulang tombol login.`,
  db_unavailable: () => 'Database belum terhubung. Silakan coba beberapa saat lagi.',
  failed: (prov) => `Gagal masuk menggunakan ${prov}. Pastikan akun memiliki email aktif lalu coba lagi.`,
};

function formatProviderName(raw: string | null): string {
  if (raw === 'google') return 'Google';
  if (raw === 'github') return 'GitHub';
  if (raw === 'facebook') return 'Facebook';
  return 'OAuth';
}

export default function SocialLoginButtons({ mode = 'login' }: Props) {
  const [status, setStatus] = useState<ProviderStatus | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [oauthError, setOauthError] = useState('');

  useEffect(() => {
    // Read OAuth redirect error from URL without requiring Suspense boundary
    const params = new URLSearchParams(window.location.search);
    const errCode = params.get('oauth_error');
    if (errCode) {
      const prov = formatProviderName(params.get('provider'));
      const fn = ERROR_MESSAGES[errCode] || ERROR_MESSAGES.failed;
      setOauthError(fn(prov));
    }

    fetch('/api/auth/oauth/providers')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setStatus(data);
      })
      .catch(() => {});
  }, []);

  const verb = mode === 'register' ? 'Daftar' : 'Lanjutkan';

  const startOAuth = (provider: 'google' | 'github' | 'facebook') => {
    setBusy(provider);
    window.location.href = `/api/auth/oauth/${provider}`;
  };

  return (
    <div className="mt-5">
      {oauthError && (
        <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold leading-relaxed">
          {oauthError}
        </div>
      )}

      <div className="space-y-2.5">
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => startOAuth('google')}
          className="w-full py-2.5 px-4 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-[#181818] text-xs font-bold flex items-center justify-center gap-2.5 transition cursor-pointer disabled:opacity-60"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
            <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
          </svg>
          <span>{busy === 'google' ? 'Mengarahkan ke Google...' : `${verb} dengan Google`}</span>
          {status && status.google && (
            <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">Aktif</span>
          )}
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => startOAuth('github')}
            className="py-2.5 px-3 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-[#181818] text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1.16-.02-2.1-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.17 1.18a10.95 10.95 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.77.11 3.06.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.66.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
            </svg>
            <span>{busy === 'github' ? 'Memuat...' : 'GitHub'}</span>
          </button>

          <button
            type="button"
            disabled={busy !== null}
            onClick={() => startOAuth('facebook')}
            className="py-2.5 px-3 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-[#181818] text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="#1877F2" aria-hidden="true">
              <path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.41 0 12.07c0 6.02 4.39 11.01 10.13 11.93v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.88v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.08 24 18.09 24 12.07z" />
            </svg>
            <span>{busy === 'facebook' ? 'Memuat...' : 'Facebook'}</span>
          </button>
        </div>
      </div>

      <div className="relative my-5 flex items-center">
        <div className="flex-grow border-t border-neutral-200" />
        <span className="px-3 text-[11px] font-semibold text-neutral-400">atau dengan email</span>
        <div className="flex-grow border-t border-neutral-200" />
      </div>
    </div>
  );
}
