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

export interface OrderEmailPayload {
  toEmail: string;
  customerName: string;
  orderNumber: string;
  status: string;
  trackingNumber?: string | null;
  courier?: string | null;
  grandTotal?: number | null;
}

const STATUS_META: Record<string, { subject: string; title: string; desc: string; badge: string }> = {
  pending_payment: {
    subject: 'Pesanan Diterima — Menunggu Pembayaran',
    title: 'Terima kasih! Pesananmu telah tercatat',
    desc: 'Silakan selesaikan pembayaran agar tim PNP Urban Co. segera mengemas pesananmu.',
    badge: 'MENUNGGU BAYAR',
  },
  paid: {
    subject: 'Pembayaran Lunas & Terkonfirmasi',
    title: 'Pembayaranmu telah kami terima!',
    desc: 'Pesananmu kini masuk antrean gudang PNP Urban Co. untuk segera disiapkan dan dikemas.',
    badge: 'LUNAS',
  },
  packing: {
    subject: 'Pesanan Sedang Dikemas',
    title: 'Tim gudang sedang mengemas pesananmu',
    desc: 'Produkmu sedang melewati pengecekan kualitas (QC) dan pengemasan aman sebelum diserahkan ke kurir.',
    badge: 'DIKEMAS',
  },
  shipped: {
    subject: 'Paket Telah Dikirim!',
    title: 'Pesananmu sedang dalam perjalanan',
    desc: 'Paket telah diserahkan ke ekspedisi. Pantau status pengiriman secara live menggunakan tombol di bawah.',
    badge: 'DIKIRIM',
  },
  delivered: {
    subject: 'Pesanan Selesai & Diterima',
    title: 'Pesanan telah sampai di tujuan',
    desc: 'Terima kasih telah berbelanja di PNP Urban Co. Semua produk dilindungi garansi resmi melalui halaman Warranty.',
    badge: 'SELESAI',
  },
  cancelled: {
    subject: 'Pesanan Dibatalkan',
    title: 'Status pesanan diperbarui: Dibatalkan',
    desc: 'Pesanan ini dibatalkan atau melewati batas waktu pembayaran. Hubungi admin jika memerlukan bantuan.',
    badge: 'DIBATALKAN',
  },
};

export async function sendOrderStatusEmail(payload: OrderEmailPayload): Promise<void> {
  const brevoKey = (process.env.BREVO_API_KEY || '').trim();
  const brevoSender = (process.env.BREVO_SENDER_EMAIL || 'bastukagnus@gmail.com').trim();
  if (brevoKey.length <= 10 || !payload.toEmail || !payload.toEmail.includes('@')) return;

  const meta = STATUS_META[payload.status] || {
    subject: `Update Pesanan ${payload.orderNumber}`,
    title: `Status pesanan berubah: ${payload.status.toUpperCase()}`,
    desc: 'Pantau perkembangan terbaru pesananmu melalui tautan pelacakan live di bawah ini.',
    badge: payload.status.toUpperCase(),
  };

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://pp-urban-co-store.vercel.app').replace(/\/+$/, '');
  const trackUrl = `${siteUrl}/track?order=${encodeURIComponent(payload.orderNumber)}`;
  const totalStr = payload.grandTotal
    ? `Rp ${Math.round(Number(payload.grandTotal)).toLocaleString('id-ID')}`
    : '';

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e5e5e5; border-radius: 16px; background: #ffffff;">
      <div style="background: #141414; color: #F2C811; padding: 16px 20px; border-radius: 12px; text-align: center;">
        <div style="font-size: 20px; font-weight: bold; color: #ffffff;">PNP Urban Co.</div>
        <div style="font-size: 11px; letter-spacing: 2px; margin-top: 4px;">LINKED IN STYLE</div>
      </div>
      <div style="margin-top: 20px;">
        <span style="display:inline-block; background:#FEF9DB; color:#181818; font-size:11px; font-weight:800; padding:4px 10px; border-radius:999px; border:1px solid #F2C811;">${meta.badge}</span>
        <h2 style="color: #181818; font-size: 18px; margin: 12px 0 8px;">${meta.title}</h2>
        <p style="color: #525252; font-size: 14px; line-height: 1.6; margin: 0;">Halo <strong>${payload.customerName}</strong>, ${meta.desc}</p>
      </div>
      <div style="background: #fafafa; border: 1px solid #e5e5e5; border-radius: 12px; padding: 14px 16px; margin: 18px 0; font-size: 13px; color: #262626; line-height: 1.7;">
        <div><strong>No. Pesanan:</strong> <span style="font-family:monospace;">${payload.orderNumber}</span></div>
        ${payload.courier ? `<div><strong>Kurir:</strong> ${payload.courier}</div>` : ''}
        ${payload.trackingNumber ? `<div><strong>No. Resi:</strong> <span style="font-family:monospace; font-weight:bold;">${payload.trackingNumber}</span></div>` : ''}
        ${totalStr ? `<div><strong>Total:</strong> ${totalStr}</div>` : ''}
      </div>
      <div style="text-align: center; margin: 22px 0 8px;">
        <a href="${trackUrl}" style="display:inline-block; background:#141414; color:#F2C811; text-decoration:none; font-weight:800; font-size:12px; padding:12px 24px; border-radius:999px; letter-spacing:0.5px;">LACAK PESANAN LIVE →</a>
      </div>
    </div>
  `;

  try {
    await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'api-key': brevoKey },
      body: JSON.stringify({
        sender: { name: 'PNP Urban Co.', email: brevoSender },
        to: [{ email: payload.toEmail, name: payload.customerName }],
        subject: `[${payload.orderNumber}] ${meta.subject}`,
        htmlContent: html,
      }),
    });
  } catch {
    // Non-blocking email notification
  }
}
