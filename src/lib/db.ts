import { Pool } from 'pg';
import bcrypt from 'bcryptjs';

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

export async function ensureSchemaAndSeed() {
  if (!hasDatabase()) return { mode: 'fallback', message: 'DATABASE_URL belum dipasang di Environment Variables.' };
  const pool = getPool();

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

    CREATE TABLE IF NOT EXISTS product_reviews (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      reviewer_name VARCHAR(120) NOT NULL,
      rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
      comment TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // Seed default Owner account (Agnus Saputra)
  const ownerPass = await bcrypt.hash('OwnerPP2026!', 10);
  await pool.query(
    `INSERT INTO users (full_name, email, phone, password_hash, role)
     VALUES ($1, $2, $3, $4, 'OWNER')
     ON CONFLICT (email) DO NOTHING`,
    ['Agnus Saputra', 'bastukagnus@gmail.com', '081234567890', ownerPass]
  );

  // Seed default store payment settings
  const defaultSettings: Array<[string, string]> = [
    ['bank_name', 'BCA'],
    ['bank_account', '1234-5678-90'],
    ['bank_holder', 'P&P Urban Co. (Agnus Saputra)'],
    ['whatsapp_admin', '6281234567890'],
    ['qris_image_url', ''],
  ];
  for (const [k, v] of defaultSettings) {
    await pool.query(
      `INSERT INTO store_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING`,
      [k, v]
    );
  }

  // Seed initial catalog if empty
  const { rows } = await pool.query('SELECT COUNT(*)::int AS cnt FROM products');
  if (rows[0].cnt === 0) {
    const seedProducts = [
      ['PP-PKA-OLV', 'Komeru Taslan Parka Olive', 'komeru-taslan-parka-olive', 'Outerwear', 'BEST SELLER', 385000, 450000,
       'Jaket parka teknis berbahan Taslan Crinkle 2.5-layer dengan resleting waterproof, 4 saku utilitas depan, dan hood adjustable untuk hujan kota maupun jalur trekking.',
       JSON.stringify(['Waterproof 10.000mm', 'Windproof', 'Lifetime Warranty', 'YKK AquaGuard']),
       JSON.stringify(['S', 'M', 'L', 'XL']), '/images/prod-parka.jpg', 35],
      ['PP-WND-BLK', 'Yukon Heavy Rain Windbreaker', 'yukon-heavy-rain-windbreaker', 'Outerwear', 'NEW S/S26', 450000, 520000,
       'Windbreaker two-tone matte black & warm sand berkonstruksi seam-sealed ringan, breathable, dan mudah dilipat untuk komuter motor maupun pendakian ringan.',
       JSON.stringify(['Seam-Sealed', 'Breathable Mesh', 'Lifetime Warranty', 'Packable']),
       JSON.stringify(['S', 'M', 'L', 'XL']), '/images/prod-windbreaker.jpg', 28],
      ['PP-BAG-BLK', 'Denali Roll-Top Rucksack 28L', 'denali-roll-top-rucksack-28l', 'Bags', 'LIMITED', 495000, 560000,
       'Tas ransel modular 28 liter berbahan Cordura 1000D anti-abrasi, dilengkapi kompartemen laptop 16 inci, strap webbing olive, dan buckle magnetik cepat.',
       JSON.stringify(['Cordura 1000D', 'Laptop 16"', 'Lifetime Warranty', 'Water-Repellent']),
       JSON.stringify(['28L']), '/images/prod-rucksack.jpg', 20],
      ['PP-VST-SND', 'Altura Technical Utility Vest', 'altura-technical-utility-vest', 'Outerwear', 'URBAN TRAIL', 350000, 410000,
       'Rompi utilitas multifungsi berbahan ripstop nylon & breathable mesh dengan 6 saku beritsleting dan D-ring gantungan aksesoris outdoor.',
       JSON.stringify(['Ripstop Nylon', '6 Utility Pockets', 'Lifetime Warranty', 'Lightweight']),
       JSON.stringify(['M', 'L', 'XL']), '/images/prod-vest.jpg', 30],
    ];
    for (const p of seedProducts) {
      await pool.query(
        `INSERT INTO products (sku, name, slug, category, badge, price, compare_at_price, description, specs_json, sizes_json, image_url, stock)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10::jsonb,$11,$12) ON CONFLICT (slug) DO NOTHING`,
        p
      );
    }
  }

  // Seed initial product reviews if empty
  const { rows: revCnt } = await pool.query('SELECT COUNT(*)::int AS cnt FROM product_reviews');
  if (revCnt[0].cnt === 0) {
    const { rows: prods } = await pool.query('SELECT id, slug FROM products LIMIT 4');
    for (const pr of prods) {
      await pool.query(
        `INSERT INTO product_reviews (product_id, reviewer_name, rating, comment) VALUES ($1, $2, $3, $4)`,
        [pr.id, 'Raka Pratama', 5, 'Bahannya tebal tapi tetap adem dipakai motoran hujan-hujanan. Jahitan rapi banget dan dapat kartu Lifetime Warranty!']
      );
    }
  }

  global.__ppInitialized = true;
  return { mode: 'postgresql', message: 'Database PostgreSQL siap & terinisialisasi (v2)!' };
}
