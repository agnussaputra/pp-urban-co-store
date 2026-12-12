import { Pool } from 'pg';
import bcrypt from 'bcryptjs';
import { INITIAL_CATALOG } from '@/lib/catalog';

declare global {
  // eslint-disable-next-line no-var
  var __ppPool: Pool | undefined;
  // eslint-disable-next-line no-var
  var __ppInitialized: boolean | undefined;
}

export function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 10);
}

export function getPool(): Pool {
  if (!global.__ppPool) {
    global.__ppPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_URL?.includes('localhost') ? false : { rejectUnauthorized: false },
      max: 10,
    });
  }
  return global.__ppPool;
}

export async function ensureSchemaAndSeed(force = false) {
  if (!hasDatabase()) return { mode: 'fallback', message: 'DATABASE_URL belum dipasang di Environment Variables.' };
  if (global.__ppInitialized && !force) {
    return { mode: 'postgresql', message: 'Database sudah siap (cached).' };
  }
  const pool = getPool();
  if (!force) {
    try {
      const { rows } = await pool.query(
        `SELECT to_regclass('public.user_addresses') AS ua,
                to_regclass('public.vouchers') AS vc,
                to_regclass('public.email_otps') AS otp,
                EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='users' AND column_name='avatar_url') AS has_oauth,
                EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='orders' AND column_name='tracking_history_json') AS has_track`
      );
      if (rows[0]?.ua && rows[0]?.vc && rows[0]?.otp && rows[0]?.has_oauth && rows[0]?.has_track) {
        global.__ppInitialized = true;
        return { mode: 'postgresql', message: 'Database sudah siap (fast-check).' };
      }
    } catch {
      // fall through to full schema initialization
    }
  }

  await pool.query(`
    CREATE EXTENSION IF NOT EXISTS "pgcrypto";

    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      full_name VARCHAR(150) NOT NULL,
      email VARCHAR(191) NOT NULL UNIQUE,
      phone VARCHAR(40),
      password_hash TEXT NOT NULL,
      role VARCHAR(30) NOT NULL DEFAULT 'CUSTOMER',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS products (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      sku VARCHAR(80) NOT NULL UNIQUE,
      name VARCHAR(191) NOT NULL,
      slug VARCHAR(191) NOT NULL UNIQUE,
      category VARCHAR(60) NOT NULL,
      badge VARCHAR(50) DEFAULT 'NEW S/S26',
      price NUMERIC(15,2) NOT NULL,
      compare_at_price NUMERIC(15,2),
      description TEXT,
      specs_json JSONB NOT NULL DEFAULT '[]'::jsonb,
      sizes_json JSONB NOT NULL DEFAULT '["S","M","L","XL"]'::jsonb,
      image_url TEXT NOT NULL,
      stock INT NOT NULL DEFAULT 20,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS orders (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      order_number VARCHAR(60) NOT NULL UNIQUE,
      user_id UUID REFERENCES users(id) ON DELETE SET NULL,
      customer_name VARCHAR(150) NOT NULL,
      customer_email VARCHAR(191) NOT NULL,
      customer_phone VARCHAR(40) NOT NULL,
      shipping_address TEXT NOT NULL,
      courier VARCHAR(60) NOT NULL DEFAULT 'JNE Regular',
      voucher_code VARCHAR(40),
      subtotal NUMERIC(15,2) NOT NULL,
      discount NUMERIC(15,2) NOT NULL DEFAULT 0,
      tax NUMERIC(15,2) NOT NULL DEFAULT 0,
      shipping_cost NUMERIC(15,2) NOT NULL DEFAULT 0,
      grand_total NUMERIC(15,2) NOT NULL,
      payment_method VARCHAR(40) NOT NULL DEFAULT 'qris',
      payment_status VARCHAR(30) NOT NULL DEFAULT 'unpaid',
      order_status VARCHAR(40) NOT NULL DEFAULT 'pending_payment',
      midtrans_token TEXT,
      midtrans_redirect_url TEXT,
      payment_proof_url TEXT,
      tracking_number VARCHAR(100),
      items_json JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_proof_url TEXT;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT FALSE;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS is_blocked BOOLEAN NOT NULL DEFAULT FALSE;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS auth_provider VARCHAR(30) NOT NULL DEFAULT 'email';
    ALTER TABLE users ADD COLUMN IF NOT EXISTS provider_id VARCHAR(191);
    ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT;

    CREATE TABLE IF NOT EXISTS email_otps (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email VARCHAR(191) NOT NULL,
      purpose VARCHAR(30) NOT NULL,
      code_hash TEXT NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS warranty_claims (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      claim_number VARCHAR(60) NOT NULL UNIQUE,
      order_number VARCHAR(60) NOT NULL,
      customer_name VARCHAR(150) NOT NULL,
      customer_email VARCHAR(191) NOT NULL,
      product_name VARCHAR(191) NOT NULL,
      damage_type VARCHAR(80) NOT NULL,
      description TEXT NOT NULL,
      status VARCHAR(40) NOT NULL DEFAULT 'submitted',
      voucher_code VARCHAR(50),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS corporate_rfqs (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      rfq_number VARCHAR(60) NOT NULL UNIQUE,
      company_name VARCHAR(191) NOT NULL,
      pic_name VARCHAR(150) NOT NULL,
      pic_email VARCHAR(191) NOT NULL,
      product_name VARCHAR(191) NOT NULL,
      qty INT NOT NULL,
      unit_price NUMERIC(15,2) NOT NULL,
      total_estimate NUMERIC(15,2) NOT NULL,
      note TEXT,
      status VARCHAR(40) NOT NULL DEFAULT 'open',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS store_settings (
      key VARCHAR(80) PRIMARY KEY,
      value TEXT NOT NULL DEFAULT '',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS user_addresses (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      label VARCHAR(60) NOT NULL DEFAULT 'Rumah',
      recipient_name VARCHAR(150) NOT NULL,
      phone VARCHAR(40) NOT NULL,
      full_address TEXT NOT NULL,
      is_primary BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS vouchers (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      code VARCHAR(40) NOT NULL UNIQUE,
      discount_pct INT NOT NULL CHECK (discount_pct >= 1 AND discount_pct <= 80),
      min_order NUMERIC(15,2) NOT NULL DEFAULT 0,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS product_reviews (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      reviewer_name VARCHAR(120) NOT NULL,
      rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
      comment TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // Only hash & seed Owner if not already present (avoids slow bcrypt on every cold start)
  const { rows: ownerCheck } = await pool.query('SELECT id FROM users WHERE email = $1', ['bastukagnus@gmail.com']);
  if (ownerCheck.length === 0) {
    const ownerPass = await bcrypt.hash('OwnerPP2026!', 10);
    await pool.query(
      `INSERT INTO users (full_name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, 'OWNER')
       ON CONFLICT (email) DO NOTHING`,
      ['Agnus Saputra', 'bastukagnus@gmail.com', '081234567890', ownerPass]
    );
  }

  // Seed default store payment settings
  const defaultSettings: Array<[string, string]> = [
    ['bank_name', 'BCA'],
    ['bank_account', '1234-5678-90'],
    ['bank_holder', 'PNP Urban Co. (Agnus Saputra)'],
    ['whatsapp_admin', '6281234567890'],
    ['qris_image_url', ''],
  ];
  for (const [k, v] of defaultSettings) {
    await pool.query(
      `INSERT INTO store_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING`,
      [k, v]
    );
  }

  // Seed default promo vouchers
  for (const [vc, pct, minOrd] of [['LINKED15', 15, 0], ['WELCOME10', 10, 0]] as const) {
    await pool.query(
      `INSERT INTO vouchers (code, discount_pct, min_order, is_active) VALUES ($1, $2, $3, TRUE) ON CONFLICT (code) DO NOTHING`,
      [vc, pct, minOrd]
    );
  }

  // Upsert all 12 flagship products
  for (const p of INITIAL_CATALOG) {
    await pool.query(
      `INSERT INTO products (sku, name, slug, category, badge, price, compare_at_price, description, specs_json, sizes_json, image_url, stock)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10::jsonb,$11,$12) ON CONFLICT (slug) DO NOTHING`,
      [
        p.sku,
        p.name,
        p.slug,
        p.category,
        p.badge,
        p.price,
        p.compare_at_price || null,
        p.description,
        JSON.stringify(p.specs_json),
        JSON.stringify(p.sizes_json),
        p.image_url,
        p.stock,
      ]
    );
  }

  const { rows: revCnt } = await pool.query('SELECT COUNT(*)::int AS cnt FROM product_reviews');
  if (revCnt[0].cnt === 0) {
    const { rows: prods } = await pool.query('SELECT id FROM products LIMIT 6');
    const samples = [
      ['Raka Pratama', 5, 'Bahannya tebal tapi tetap adem dipakai motoran hujan-hujanan. Jahitan rapi banget dan dapat kartu Lifetime Warranty!'],
      ['Nadia Kusuma', 5, 'Pengiriman cepat, packaging rapi banget kayak brand outdoor mahal. Ukuran pas sesuai size chart.'],
      ['Dimas Aditya', 5, 'Dipakai naik ke Papandayan aman banget dari angin dan gerimis. Saku-sakunya kepakai semua!'],
    ];
    for (let i = 0; i < prods.length; i++) {
      const s = samples[i % samples.length];
      await pool.query(
        `INSERT INTO product_reviews (product_id, reviewer_name, rating, comment) VALUES ($1, $2, $3, $4)`,
        [prods[i].id, s[0], s[1], s[2]]
      );
    }
  }

  global.__ppInitialized = true;
  return { mode: 'postgresql', message: 'Database PostgreSQL siap dengan 12 produk flagship (fast-cached)!' };
}
