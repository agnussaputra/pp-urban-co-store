import { NextResponse } from 'next/server';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { sendOtpEmail } from '@/lib/mailer';
import { formatFriendlyError } from '@/lib/formatError';

const SendOtpSchema = z.object({
  email: z.string().trim().email('Format email tidak valid (contoh: nama@email.com).'),
  purpose: z.enum(['register', 'reset']),
  website: z.string().optional(), // anti-bot honeypot
});

export async function GET() {
  const hasBrevo = Boolean((process.env.BREVO_API_KEY || '').trim().length > 10);
  const hasResend = Boolean((process.env.RESEND_API_KEY || '').trim().length > 10);
  const sender = (process.env.BREVO_SENDER_EMAIL || 'bastukagnus@gmail.com').trim();
  return NextResponse.json({ ok: true, brevoKeyLoaded: hasBrevo, resendKeyLoaded: hasResend, sender });
}

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    const body = SendOtpSchema.parse(raw);

    // Anti-bot honeypot check: bots fill hidden fields
    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true, message: 'Permintaan diproses.' });
    }

    const emailNorm = body.email.toLowerCase();
    const rlKey = `otp:${body.purpose}:${getClientIp(req)}:${emailNorm}`;
    const rl = checkRateLimit(rlKey, 5, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Terlalu banyak permintaan kode OTP. Coba lagi dalam ${Math.ceil(rl.retryAfterSec / 60)} menit.` },
        { status: 429 }
      );
    }

    if (!hasDatabase()) {
      return NextResponse.json({ error: 'Database belum terhubung.' }, { status: 503 });
    }
    await ensureSchemaAndSeed();
    const pool = getPool();

    const { rows: existing } = await pool.query(
      'SELECT id, role, is_blocked FROM users WHERE LOWER(email) = $1 LIMIT 1',
      [emailNorm]
    );

    if (body.purpose === 'register' && existing.length > 0) {
      return NextResponse.json({ error: 'Email ini sudah terdaftar. Silakan langsung masuk.' }, { status: 409 });
    }

    if (body.purpose === 'reset') {
      if (!existing.length) {
        return NextResponse.json({ error: 'Email tidak ditemukan pada sistem.' }, { status: 404 });
      }
      if (existing[0].role === 'OWNER') {
        return NextResponse.json(
          { error: 'Demi keamanan, akun Owner tidak dapat direset lewat halaman publik. Ubah sandi dari dalam Panel Owner.' },
          { status: 403 }
        );
      }
      if (existing[0].is_blocked) {
        return NextResponse.json({ error: 'Akun ini sedang dinonaktifkan oleh Owner.' }, { status: 403 });
      }
    }

    const otpCode = String(crypto.randomInt(100000, 999999));
    const otpHash = await bcrypt.hash(otpCode, 8);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // Invalidate previous unused OTPs for same email & purpose
    await pool.query(
      'DELETE FROM email_otps WHERE LOWER(email) = $1 AND purpose = $2',
      [emailNorm, body.purpose]
    );
    await pool.query(
      'INSERT INTO email_otps (email, purpose, code_hash, expires_at) VALUES ($1, $2, $3, $4)',
      [emailNorm, body.purpose, otpHash, expiresAt.toISOString()]
    );

    const mailRes = await sendOtpEmail(emailNorm, otpCode, body.purpose);

    if (mailRes.sent) {
      return NextResponse.json({
        ok: true,
        provider: mailRes.provider,
        message: `Kode OTP 6 digit telah dikirim ke ${emailNorm}. Berlaku 10 menit.`,
      });
    }

    // Demo fallback ONLY when RESEND_API_KEY is not configured yet
    return NextResponse.json({
      ok: true,
      provider: 'demo',
      devOtp: otpCode,
      message: `Mode Demo OTP (${mailRes.reason || 'email belum aktif'}). Gunakan kode di layar untuk verifikasi.`,
    });
  } catch (err) {
    return NextResponse.json(
      { error: formatFriendlyError(err, 'Gagal mengirim kode OTP.') },
      { status: 400 }
    );
  }
}
