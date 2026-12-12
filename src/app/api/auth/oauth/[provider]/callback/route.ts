import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { ensureSchemaAndSeed, getPool, hasDatabase } from '@/lib/db';
import { createSessionCookie } from '@/lib/auth';
import {
  exchangeCodeForProfile,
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
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const providerError = url.searchParams.get('error');

  if (!isValidProvider(provider)) {
    return NextResponse.redirect(`${baseUrl}/login?oauth_error=invalid_provider`);
  }
  if (providerError) {
    return NextResponse.redirect(`${baseUrl}/login?oauth_error=cancelled&provider=${provider}`);
  }
  if (!isProviderConfigured(provider)) {
    return NextResponse.redirect(`${baseUrl}/login?oauth_error=not_configured&provider=${provider}`);
  }

  const store = await cookies();
  const savedState = store.get(OAUTH_STATE_COOKIE)?.value || '';
  store.delete(OAUTH_STATE_COOKIE);

  if (!code || !state || savedState !== `${provider}:${state}`) {
    return NextResponse.redirect(`${baseUrl}/login?oauth_error=invalid_state&provider=${provider}`);
  }

  try {
    if (!hasDatabase()) {
      return NextResponse.redirect(`${baseUrl}/login?oauth_error=db_unavailable&provider=${provider}`);
    }
    await ensureSchemaAndSeed();

    const profile = await exchangeCodeForProfile(req, provider, code);
    const pool = getPool();

    // Ensure OAuth columns exist even on pre-existing Supabase databases
    await pool.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS auth_provider VARCHAR(30) NOT NULL DEFAULT 'email';
      ALTER TABLE users ADD COLUMN IF NOT EXISTS provider_id VARCHAR(191);
      ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT;
    `);

    // Check if email already exists (auto-link seamlessly)
    const { rows } = await pool.query(
      `SELECT id, full_name, email, role, COALESCE(is_blocked, FALSE) AS is_blocked, avatar_url
       FROM users WHERE LOWER(email) = $1 LIMIT 1`,
      [profile.email]
    );

    let sessionUser: { id: string; email: string; fullName: string; role: 'OWNER' | 'CUSTOMER' };

    if (rows.length > 0) {
      const existing = rows[0];
      if (existing.is_blocked) {
        return NextResponse.redirect(`${baseUrl}/login?oauth_error=blocked&provider=${provider}`);
      }
      await pool.query(
        `UPDATE users
         SET email_verified = TRUE,
             avatar_url = COALESCE(NULLIF(avatar_url, ''), $1),
             provider_id = COALESCE(NULLIF(provider_id, ''), $2)
         WHERE id = $3`,
        [profile.avatarUrl || null, profile.providerId, existing.id]
      );
      sessionUser = {
        id: existing.id,
        email: existing.email,
        fullName: existing.full_name,
        role: existing.role === 'OWNER' ? 'OWNER' : 'CUSTOMER',
      };
    } else {
      const randomSecret = crypto.randomBytes(32).toString('hex');
      const passwordHash = await bcrypt.hash(randomSecret, 10);
      const inserted = await pool.query(
        `INSERT INTO users (full_name, email, phone, password_hash, role, email_verified, auth_provider, provider_id, avatar_url)
         VALUES ($1, $2, '', $3, 'CUSTOMER', TRUE, $4, $5, $6)
         RETURNING id, full_name, email, role`,
        [
          profile.fullName.slice(0, 150),
          profile.email,
          passwordHash,
          provider,
          profile.providerId,
          profile.avatarUrl || null,
        ]
      );
      const u = inserted.rows[0];
      sessionUser = {
        id: u.id,
        email: u.email,
        fullName: u.full_name,
        role: 'CUSTOMER',
      };
    }

    await createSessionCookie(sessionUser);
    return NextResponse.redirect(`${baseUrl}${sessionUser.role === 'OWNER' ? '/owner' : '/account'}`);
  } catch (err) {
    console.error(`[OAuth ${provider}] callback error:`, err);
    return NextResponse.redirect(`${baseUrl}/login?oauth_error=failed&provider=${provider}`);
  }
}
