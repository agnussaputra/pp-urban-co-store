export interface SendOtpEmailResult {
  sent: boolean;
  provider: 'resend' | 'demo';
}

export async function sendOtpEmail(
  toEmail: string,
  otpCode: string,
  purpose: 'register' | 'reset'
): Promise<SendOtpEmailResult> {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  const fromAddr = (process.env.RESEND_FROM_EMAIL || 'PNP Urban Co. <onboarding@resend.dev>').trim();

  if (apiKey.length < 10) {
    return { sent: false, provider: 'demo' };
  }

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

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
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
    return { sent: false, provider: 'demo' };
  } catch {
    return { sent: false, provider: 'demo' };
  }
}
