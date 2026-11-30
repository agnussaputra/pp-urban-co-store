import { NextResponse } from 'next/server';
import { getPool, hasDatabase } from '@/lib/db';
import { INITIAL_CATALOG } from '@/lib/catalog';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

interface ChatTurn {
  role: 'user' | 'bot';
  text: string;
}

interface CatalogItem {
  id: string;
  name: string;
  slug: string;
  category: string;
  price: number;
  stock: number;
  sizes_json: string[];
  specs_json: string[];
  image_url: string;
}

const fmt = (n: number) => 'Rp ' + Math.round(Number(n)).toLocaleString('id-ID');

async function loadLiveContext(): Promise<{ products: CatalogItem[]; vouchers: string[] }> {
  let products: CatalogItem[] = INITIAL_CATALOG.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    category: p.category,
    price: Number(p.price),
    stock: p.stock,
    sizes_json: p.sizes_json,
    specs_json: p.specs_json,
    image_url: p.image_url,
  }));
  let vouchers = ['LINKED15 (Diskon 15%)', 'WELCOME10 (Diskon 10%)'];

  if (hasDatabase()) {
    try {
      const pool = getPool();
      const [pRes, vRes] = await Promise.all([
        pool.query('SELECT id, name, slug, category, price, stock, sizes_json, specs_json, image_url FROM products WHERE is_active = TRUE ORDER BY created_at DESC LIMIT 30'),
        pool.query('SELECT code, discount_pct, min_order FROM vouchers WHERE is_active = TRUE'),
      ]);
      if (pRes.rows.length > 0) {
        products = pRes.rows.map((r) => ({
          id: String(r.id),
          name: String(r.name),
          slug: String(r.slug),
          category: String(r.category),
          price: Number(r.price),
          stock: Number(r.stock),
          sizes_json: Array.isArray(r.sizes_json) ? r.sizes_json : ['S', 'M', 'L', 'XL'],
          specs_json: Array.isArray(r.specs_json) ? r.specs_json : [],
          image_url: String(r.image_url || '/images/prod-parka.jpg'),
        }));
      }
      if (vRes.rows.length > 0) {
        vouchers = vRes.rows.map(
          (v) => `${v.code} (Diskon ${v.discount_pct}%${Number(v.min_order) > 0 ? `, min. ${fmt(Number(v.min_order))}` : ''})`
        );
      }
    } catch {
      // keep fallback context
    }
  }
  return { products, vouchers };
}

function pickSuggestedProducts(replyText: string, userQuery: string, products: CatalogItem[]) {
  const combined = `${replyText} ${userQuery}`.toLowerCase();
  const matched = products.filter((p) => {
    const firstWord = p.name.split(' ')[0].toLowerCase();
    return combined.includes(p.name.toLowerCase()) || (firstWord.length > 3 && combined.includes(firstWord));
  });
  return matched.slice(0, 3).map((p) => ({
    name: p.name,
    slug: p.slug,
    price: p.price,
    category: p.category,
    image_url: p.image_url,
  }));
}

function smartFallback(query: string, products: CatalogItem[], vouchers: string[]): string {
  const q = query.toLowerCase();
  const budgetMatch = q.match(/(\d{2,3})\s*(rb|ribu|k)/);
  const maxBudget = budgetMatch ? parseInt(budgetMatch[1], 10) * 1000 : 0;

  if (maxBudget > 0) {
    const inBudget = products.filter((p) => p.price <= maxBudget).slice(0, 3);
    if (inBudget.length) {
      const list = inBudget.map((p) => `${p.name} (${fmt(p.price)})`).join(', ');
      return `Untuk budget sekitar ${fmt(maxBudget)}, kamu bisa cek: ${list}. Jangan lupa pakai kode LINKED15 biar makin hemat 15%!`;
    }
  }
  if (q.includes('kendala') || q.includes('kirim') || q.includes('paket') || q.includes('telat')) {
    return 'Jika ada kendala pengiriman atau paket belum sampai, kamu bisa cek status resi di halaman Lacak Pesanan (/track) atau langsung klik tombol "Hubungi Admin Langsung via WhatsApp" di bawah dengan menyertakan nomor pesananmu ya!';
  }
  if (q.includes('promo') || q.includes('diskon') || q.includes('voucher') || q.includes('ongkir')) {
    return `Promo aktif saat ini: ${vouchers.join(', ')}. Selain itu, belanja minimal Rp 400.000 otomatis dapat Gratis Ongkir!`;
  }
  if (q.includes('ukur') || q.includes('size') || q.includes('tinggi') || q.includes('berat')) {
    return 'Untuk rekomendasi ukuran S–XL paling pas, coba fitur Asisten Pilih Ukuran (/outfit-builder) atau sebutkan tinggi & berat badanmu di sini (misal: 172cm 68kg)!';
  }
  if (q.includes('lacak') || q.includes('resi') || q.includes('invoice')) {
    return 'Kamu bisa cek status pesanan, nomor resi, dan cetak Invoice resmi di halaman Lacak Pesanan (/track) menggunakan nomor order PP-YYYYMMDD-XXXX.';
  }
  if (q.includes('garansi') || q.includes('warranty') || q.includes('rusak')) {
    return 'Produk Outerwear & Bags P&P Urban Co. dilindungi Lifetime Warranty (gratis reparasi jahitan/ritsleting 14–21 hari kerja, atau voucher kompensasi 35%).';
  }
  if (q.includes('b2b') || q.includes('grosir') || q.includes('korporat') || q.includes('seragam')) {
    return 'Untuk order perusahaan/komunitas (MOQ mulai 24 pcs + bordir logo), kamu bisa langsung ketik jumlah pcs di halaman Corporate B2B (/corporate) untuk diskon otomatis 10%–25%.';
  }
  if (q.includes('jaket') || q.includes('hujan') || q.includes('gunung') || q.includes('fleece') || q.includes('parka')) {
    const out = products.filter((p) => p.category === 'Outerwear').slice(0, 3);
    return `Rekomendasi jaket urban outdoor kami: ${out.map((p) => `${p.name} (${fmt(p.price)})`).join(', ')}. Semuanya bergaransi seumur hidup!`;
  }
  if (q.includes('tas') || q.includes('ransel') || q.includes('tote') || q.includes('sling')) {
    const bags = products.filter((p) => p.category === 'Bags').slice(0, 3);
    return `Koleksi tas tahan air kami: ${bags.map((p) => `${p.name} (${fmt(p.price)})`).join(', ')}.`;
  }
  return 'Halo! Saya siap bantu cari jaket, tas, celana, saran ukuran, promo aktif (LINKED15), atau info pesanan P&P Urban Co. Coba tulis kebutuhanmu, misalnya "jaket hujan budget 400rb" atau "tas laptop tahan air".';
}

export async function GET() {
  const hasGroq = Boolean((process.env.GROQ_API_KEY || '').trim().length > 10);
  const hasGemini = Boolean((process.env.GEMINI_API_KEY || '').trim().length > 10);
  return NextResponse.json({
    ok: true,
    providers: { groq: hasGroq, gemini: hasGemini },
  });
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`chat:${ip}`, 25, 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { reply: 'Terlalu banyak pesan dalam 1 menit. Tunggu sebentar ya, atau hubungi Admin via WhatsApp.' },
        { status: 429 }
      );
    }

    const body = await req.json();
    const message = String(body?.message || '').trim().slice(0, 500);
    const history: ChatTurn[] = Array.isArray(body?.history) ? body.history.slice(-8) : [];
    if (!message) {
      return NextResponse.json({ error: 'Pesan tidak boleh kosong.' }, { status: 400 });
    }

    const { products, vouchers } = await loadLiveContext();
    const catalogSummary = products
      .map(
        (p) =>
          `- ${p.name} [${p.category}] | Harga: ${fmt(p.price)} | Stok: ${p.stock} | Ukuran: ${p.sizes_json.join('/')} | Fitur: ${p.specs_json.join(', ')}`
      )
      .join('\n');

    const systemPrompt = `Kamu adalah "P&P Trail AI Assistant", asisten belanja AI resmi yang ramah, santai, cerdas, dan membantu untuk toko online fesyen urban outdoor **P&P Urban Co.** (Linked In Style, berlokasi di Depok, Jawa Barat).

ATURAN PENTING:
1. Jawab dalam Bahasa Indonesia yang ramah, natural, singkat (maksimal 3-4 kalimat per balasan), dan langsung menjawab pertanyaan pembeli secara interaktif.
2. Selalu rekomendasikan HANYA produk asli dari katalog di bawah ini beserta harganya yang akurat. Jangan mengarang produk yang tidak ada.
3. Jika pembeli menyebutkan tinggi & berat badan, bantu hitung saran ukuran (S/M/L/XL) dan sarankan juga /outfit-builder.
4. Informasi toko resmi:
   - Voucher aktif: ${vouchers.join(', ')}
   - Gratis Ongkir: otomatis untuk belanja minimal Rp 400.000 (estimasi ongkir otomatis per wilayah di /checkout).
   - Pembayaran: QRIS, Transfer Bank, dan COD / Click & Collect.
   - Pelacakan, Kendala Pengiriman & Invoice: cek di /track dan /invoice/[nomor-pesanan], atau hubungi Admin via tombol WhatsApp jika butuh bantuan langsung.
   - Garansi: Lifetime Warranty (/lifetime-warranty) untuk Outerwear & Bags (gratis reparasi 14-21 hari kerja, atau voucher 35% jika tidak bisa diperbaiki).
   - Corporate B2B: di /corporate, MOQ mulai 24 pcs (diskon 10%-25%, bisa custom bordir logo).

KATALOG PRODUK LIVE SAAT INI:
${catalogSummary}`;

    // 1. Primary: Groq Free AI (Nov 2026 active Free-Tier models: gpt-oss-120b, gpt-oss-20b, qwen3.8-27b)
    const groqKey = (process.env.GROQ_API_KEY || '').trim();
    if (groqKey.length > 10) {
      for (const gqModel of ['openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'qwen/qwen3.8-27b']) {
        try {
          const gqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${groqKey}`,
            },
            body: JSON.stringify({
              model: gqModel,
              temperature: 0.7,
              max_tokens: 360,
              messages: [
                { role: 'system', content: systemPrompt },
                ...history.map((h) => ({
                  role: h.role === 'user' ? 'user' : 'assistant',
                  content: h.text,
                })),
                { role: 'user', content: message },
              ],
            }),
          });
          if (gqRes.ok) {
            const gqData = await gqRes.json();
            const reply = gqData?.choices?.[0]?.message?.content?.trim();
            if (reply) {
              return NextResponse.json({
                reply,
                mode: 'groq',
                model: gqModel,
                suggestedProducts: pickSuggestedProducts(reply, message, products),
              });
            }
          }
        } catch {
          // try next active Groq model
        }
      }
    }

    // 2. Secondary: Google Gemini API
    const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (geminiKey.length > 10) {
      const contents = [
        ...history.map((h) => ({
          role: h.role === 'user' ? 'user' : 'model',
          parts: [{ text: h.text }],
        })),
        { role: 'user', parts: [{ text: message }] },
      ];

      for (const model of ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash']) {
        try {
          const gRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': geminiKey,
              },
              body: JSON.stringify({
                system_instruction: { parts: [{ text: systemPrompt }] },
                contents,
                generationConfig: { temperature: 0.7, maxOutputTokens: 360 },
              }),
            }
          );
          if (gRes.ok) {
            const gData = await gRes.json();
            const reply = gData?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
            if (reply) {
              return NextResponse.json({
                reply,
                mode: 'gemini',
                suggestedProducts: pickSuggestedProducts(reply, message, products),
              });
            }
          }
        } catch {
          // try next model
        }
      }
    }

    const fallbackReply = smartFallback(message, products, vouchers);
    return NextResponse.json({
      reply: fallbackReply,
      mode: 'smart-fallback',
      suggestedProducts: pickSuggestedProducts(fallbackReply, message, products),
    });
  } catch {
    return NextResponse.json({
      reply: 'Maaf, asisten sedang sibuk sebentar. Kamu bisa coba kirim ulang pesan atau hubungi Admin langsung via WhatsApp di bawah.',
      mode: 'smart-fallback',
      suggestedProducts: [],
    });
  }
}
