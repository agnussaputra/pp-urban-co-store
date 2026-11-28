# P&P Urban Co. ("LINKED IN STYLE") — Production Full-Stack E-Commerce

Website fashion urban outdoor siap jualan (User Storefront + Akun Pelanggan + Pembayaran Midtrans/QRIS + Lifetime Warranty + Corporate B2B + Owner Backoffice CRUD Produk).

## Akun Owner Default (Otomatis Dibuat saat Setup)
- **Email:** `bastukagnus@gmail.com`
- **Password:** `OwnerPP2026!` *(segera ganti setelah login atau ubah lewat database)*

## Cara Deploy Live ke Vercel + Supabase (Gratis, 5 Menit)
1. Buat project gratis di [supabase.com](https://supabase.com) → buka **Connect / Database** → salin **Transaction Pooler URI** sebagai `DATABASE_URL`.
2. Push folder ini ke GitHub, lalu **Import** di [vercel.com/new](https://vercel.com/new).
3. Di Vercel **Environment Variables**, masukkan:
   - `DATABASE_URL` = URI PostgreSQL Supabase kamu
   - `JWT_SECRET` = teks acak bebas (misal `pp-urban-co-secret-2026`)
   - *(Opsional untuk pembayaran Midtrans)* `MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY`, `MIDTRANS_IS_PRODUCTION=false`
4. Klik **Deploy**. Setelah live, buka `https://domain-kamu.vercel.app/api/setup` sekali untuk otomatis membuat semua tabel PostgreSQL, 6 produk awal, dan akun Owner!
