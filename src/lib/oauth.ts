import crypto from 'crypto';

export type OAuthProviderId = 'google' | 'github' | 'facebook';

export interface OAuthProfile {
  provider: OAuthProviderId;
  providerId: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
}

export const OAUTH_STATE_COOKIE = 'pnp_oauth_state';

export function isValidProvider(p: string): p is OAuthProviderId {
  return p === 'google' || p === 'github' || p === 'facebook';
}

export function getProviderLabel(p: OAuthProviderId): string {
  if (p === 'google') return 'Google';
  if (p === 'github') return 'GitHub';
  return 'Facebook';
}

export function getProviderCredentials(provider: OAuthProviderId) {
  if (provider === 'google') {
    return {
      clientId: (process.env.GOOGLE_CLIENT_ID || '').trim(),
      clientSecret: (process.env.GOOGLE_CLIENT_SECRET || '').trim(),
    };
  }
  if (provider === 'github') {
    return {
      clientId: (process.env.GITHUB_CLIENT_ID || '').trim(),
      clientSecret: (process.env.GITHUB_CLIENT_SECRET || '').trim(),
    };
  }
  return {
    clientId: (process.env.FACEBOOK_CLIENT_ID || '').trim(),
    clientSecret: (process.env.FACEBOOK_CLIENT_SECRET || '').trim(),
  };
}

export function isProviderConfigured(provider: OAuthProviderId): boolean {
  const { clientId, clientSecret } = getProviderCredentials(provider);
  return Boolean(clientId && clientSecret);
}

export function getBaseUrl(req: Request): string {
  const envUrl = (process.env.NEXT_PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');
  if (envUrl) return envUrl;
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  const proto = req.headers.get('x-forwarded-proto') || (host?.includes('localhost') ? 'http' : 'https');
  if (host) return `${proto}://${host}`;
  return new URL(req.url).origin;
}

export function getCallbackUrl(req: Request, provider: OAuthProviderId): string {
  return `${getBaseUrl(req)}/api/auth/oauth/${provider}/callback`;
}

export function generateOAuthState(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function buildAuthorizationUrl(req: Request, provider: OAuthProviderId, state: string): string {
  const { clientId } = getProviderCredentials(provider);
  const redirectUri = getCallbackUrl(req, provider);

  if (provider === 'google') {
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      access_type: 'online',
      prompt: 'select_account',
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  if (provider === 'github') {
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      scope: 'read:user user:email',
      state,
    });
    return `https://github.com/login/oauth/authorize?${params.toString()}`;
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'email,public_profile',
    state,
  });
  return `https://www.facebook.com/v21.0/dialog/oauth?${params.toString()}`;
}

export async function exchangeCodeForProfile(
  req: Request,
  provider: OAuthProviderId,
  code: string
): Promise<OAuthProfile> {
  const { clientId, clientSecret } = getProviderCredentials(provider);
  const redirectUri = getCallbackUrl(req, provider);

  if (provider === 'google') {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      throw new Error('Gagal menukar token Google OAuth.');
    }

    const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const user = await userRes.json();
    if (!userRes.ok || !user.email) {
      throw new Error('Akun Google tidak menyertakan alamat email.');
    }

    return {
      provider: 'google',
      providerId: String(user.sub || user.id || ''),
      email: String(user.email).toLowerCase(),
      fullName: String(user.name || user.email.split('@')[0]),
      avatarUrl: user.picture ? String(user.picture) : undefined,
    };
  }

  if (provider === 'github') {
    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: redirectUri,
      }),
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      throw new Error('Gagal menukar token GitHub OAuth.');
    }

    const headers = {
      Authorization: `Bearer ${tokenData.access_token}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'PNP-Urban-Co-Store',
    };
    const userRes = await fetch('https://api.github.com/user', { headers });
    const user = await userRes.json();
    if (!userRes.ok || !user.id) {
      throw new Error('Gagal membaca profil GitHub.');
    }

    let email = user.email ? String(user.email) : '';
    if (!email) {
      const emailRes = await fetch('https://api.github.com/user/emails', { headers });
      if (emailRes.ok) {
        const emails = (await emailRes.json()) as Array<{ email: string; primary?: boolean; verified?: boolean }>;
        const preferred = emails.find((e) => e.primary && e.verified) || emails.find((e) => e.verified) || emails[0];
        if (preferred?.email) email = preferred.email;
      }
    }
    if (!email) {
      throw new Error('Email akun GitHub tidak dapat diakses. Pastikan email utama aktif di GitHub.');
    }

    return {
      provider: 'github',
      providerId: String(user.id),
      email: email.toLowerCase(),
      fullName: String(user.name || user.login || email.split('@')[0]),
      avatarUrl: user.avatar_url ? String(user.avatar_url) : undefined,
    };
  }

  // Facebook OAuth 2.0
  const tokenParams = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: redirectUri,
    code,
  });
  const tokenRes = await fetch(`https://graph.facebook.com/v21.0/oauth/access_token?${tokenParams.toString()}`);
  const tokenData = await tokenRes.json();
  if (!tokenRes.ok || !tokenData.access_token) {
    throw new Error('Gagal menukar token Facebook OAuth.');
  }

  const profileParams = new URLSearchParams({
    fields: 'id,name,email,picture.type(large)',
    access_token: tokenData.access_token,
  });
  const userRes = await fetch(`https://graph.facebook.com/v21.0/me?${profileParams.toString()}`);
  const user = await userRes.json();
  if (!userRes.ok || !user.id) {
    throw new Error('Gagal membaca profil Facebook.');
  }
  if (!user.email) {
    throw new Error('Akun Facebook belum memberikan izin email. Gunakan Google atau email biasa.');
  }

  return {
    provider: 'facebook',
    providerId: String(user.id),
    email: String(user.email).toLowerCase(),
    fullName: String(user.name || String(user.email).split('@')[0]),
    avatarUrl: user.picture?.data?.url ? String(user.picture.data.url) : undefined,
  };
}
