export interface SendOtpEmailResult {
  sent: boolean;
  provider: 'brevo' | 'resend' | 'demo';
  reason?: string;
}

export async function sendOtpEmail(
  toEmail: string,
  otpCode: string,
  purpose: 'register' | 'reset'
): Promise<SendOtpEmailResult> {
  const subject =
    purpose === 'register'
      ? `Kode Verifikasi Akun PNP Urban Co.: ${otpCode}`
      : `Kode Reset Kata Sandi PNP Urban Co.: ${otpCode}`;

  const heading =
    purpose === 'register' ? 'Verifikasi Pendaftaran Akun' : 'Konfirmasi Reset Kata Sandi';

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e5e5e5; border-radius: 16px; background: #ffffff;">
      <div style="background: #181818; color: #F2C811; padding: 16px 20px; border-radius: 12px; text-align: center;">
        <div style="font-size: 20px; font-weight: bold; color: #ffffff;">PNP Urban Co.</div>
        <div style="font-size: 11px; letter-spacing: 2px; margin-top: 4px;">LINKED IN STYLE</div>
      </div>
      <h2 style="color: #181818; font-size: 18px; margin-top: 24px;">${heading}</h2>
      <p style="color: #525252; font-size: 14px; line-height: 1.6;">
        Gunakan kode OTP 6 digit di bawah ini untuk melanjutkan. Kode ini berlaku selama <strong>10 menit</strong> dan bersifat rahasia:
      </p>
      <div style="background: #FEF9DB; border: 1px solid #F2C811; border-radius: 12px; padding: 18px; text-align: center; margin: 20px 0;">
        <span style="font-family: monospace; font-size: 32px; font-weight: 900; letter-spacing: 8px; color: #181818;">${otpCode}</span>
      </div>
      <p style="color: #737373; font-size: 12px; line-height: 1.5;">
        Jika kamu tidak merasa meminta kode ini, abaikan email ini. Jangan pernah membagikan kode OTP kepada siapa pun.
      </p>
    </div>
  `;

  // 1. Primary: Brevo Transactional Email API (Free 300/day, works with verified Gmail without custom domain)
  const brevoKey = (process.env.BREVO_API_KEY || '').trim();
  const brevoSender = (process.env.BREVO_SENDER_EMAIL || 'bastukagnus@gmail.com').trim();
  if (brevoKey.length > 10) {
    try {
      const bRes = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-key': brevoKey,
        },
        body: JSON.stringify({
          sender: { name: 'PNP Urban Co.', email: brevoSender },
          to: [{ email: toEmail }],
          subject,
          htmlContent: html,
        }),
      });
      if (bRes.ok) {
        return { sent: true, provider: 'brevo' };
      }
      const errTxt = await bRes.text().catch(() => '');
      return { sent: false, provider: 'demo', reason: `Brevo HTTP ${bRes.status}: ${errTxt.slice(0, 180)}` };
    } catch (e) {
      return { sent: false, provider: 'demo', reason: `Brevo network error: ${e instanceof Error ? e.message : 'unknown'}` };
    }
  }

  // 2. Secondary: Resend REST API
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  const fromAddr = (process.env.RESEND_FROM_EMAIL || 'PNP Urban Co. <onboarding@resend.dev>').trim();
  if (resendKey.length > 10) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${resendKey}`,
        },
        body: JSON.stringify({
          from: fromAddr,
          to: [toEmail],
          subject,
          html,
        }),
      });
      if (res.ok) {
        return { sent: true, provider: 'resend' };
      }
    } catch {
      // fall through to demo
    }
  }

  return { sent: false, provider: 'demo', reason: 'BREVO_API_KEY / RESEND_API_KEY belum terdeteksi di server.' };
}
