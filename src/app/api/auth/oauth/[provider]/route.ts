import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  buildAuthorizationUrl,
  generateOAuthState,
  getBaseUrl,
  isProviderConfigured,
  isValidProvider,
  OAUTH_STATE_COOKIE,
} from '@/lib/oauth';

export async function GET(
  req: Request,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider } = await context.params;
  const baseUrl = getBaseUrl(req);

  if (!isValidProvider(provider)) {
    return NextResponse.redirect(`${baseUrl}/login?oauth_error=invalid_provider`);
  }

  if (!isProviderConfigured(provider)) {
    return NextResponse.redirect(`${baseUrl}/login?oauth_error=not_configured&provider=${provider}`);
  }

  const state = generateOAuthState();
  const store = await cookies();
  store.set(OAUTH_STATE_COOKIE, `${provider}:${state}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 10, // 10 minutes
  });

  const authUrl = buildAuthorizationUrl(req, provider, state);
  return NextResponse.redirect(authUrl);
}
