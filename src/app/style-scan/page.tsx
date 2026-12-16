'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Camera, Sparkles, ShoppingBag, Palette, CheckCircle2 } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';

interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  category: string;
  price: number;
  image_url: string;
  sizes_json?: string[];
  stock: number;
}

interface ColorResult {
  hex: string;
  toneLabel: string;
  harmonyNote: string;
  keywords: RegExp;
}

const fmt = (n: number) => 'Rp ' + Math.round(Number(n || 0)).toLocaleString('id-ID');

function classifyColor(r: number, g: number, b: number): ColorResult {
  const hex = '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase();
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const sat = max === 0 ? 0 : (max - min) / max;

  if (brightness < 65) {
    return {
      hex,
      toneLabel: 'Charcoal / Hitam Gelap',
      harmonyNote: 'Warna gelap netral sangat kontras dan berkelas dipadukan dengan Earth Olive, Sand Khaki, atau aksen Trail Gold.',
      keywords: /(cargo|boonie|shorts|fleece|totepack|anorak|flannel)/i,
    };
  }
  if (brightness > 195 && sat < 0.25) {
    return {
      hex,
      toneLabel: 'Putih / Off-White Cerah',
      harmonyNote: 'Nuansa terang cocok diberi kontras outerwear gelap waterproof atau tas modular warna charcoal/olive.',
      keywords: /(parka|windbreaker|vest|sling|rucksack|fleece)/i,
    };
  }
  if (g >= r && g >= b && sat >= 0.15) {
    return {
      hex,
      toneLabel: 'Earth Green / Olive',
      harmonyNote: 'Tone hijau alami menyatu sempurna dengan warna khaki, hitam matte, dan aksesori teknis urban trail.',
      keywords: /(shorts|boonie|tee|parka|sling|cap)/i,
    };
  }
  if (r > b && g > b && sat >= 0.18) {
    return {
      hex,
      toneLabel: 'Warm Earth / Khaki / Cokelat',
      harmonyNote: 'Palet hangat bumi sangat serasi dengan jaket hitam/olive, fleece charcoal, dan tas Cordura gelap.',
      keywords: /(fleece|windbreaker|totepack|sling|parka|vest)/i,
    };
  }
  return {
    hex,
    toneLabel: 'Cool Navy / Slate / Warna Aksen',
    harmonyNote: 'Nuansa dingin paling rapi diimbangi dengan item monokrom charcoal, sand khaki, atau tas waterproof hitam.',
    keywords: /(cargo|tee|sling|duffel|anorak|cap)/i,
  };
}

export default function StyleScanPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [preview, setPreview] = useState('');
  const [colorInfo, setColorInfo] = useState<ColorResult | null>(null);
  const [aiTip, setAiTip] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [addedId, setAddedId] = useState('');
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.products)) setProducts(d.products.filter((p: Product) => p.stock > 0));
      })
      .catch(() => {});
  }, []);

  const analyzeFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setPreview(dataUrl);
      const img = new Image();
      img.onload = async () => {
        const canvas = document.createElement('canvas');
        canvas.width = 48;
        canvas.height = 48;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, 48, 48);
        // Sample center 50% (where the outfit usually sits)
        const data = ctx.getImageData(12, 12, 24, 24).data;
        let r = 0, g = 0, b = 0, count = 0;
        for (let i = 0; i < data.length; i += 4) {
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
          count += 1;
        }
        const result = classifyColor(Math.round(r / count), Math.round(g / count), Math.round(b / count));
        setColorInfo(result);
        setAiTip('');
        setLoadingAi(true);
        try {
          const res = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              message: `Pelanggan memindai warna pakaiannya dengan warna dominan ${result.toneLabel} (${result.hex}). Berikan 2 kalimat saran padu padan singkat menggunakan produk PNP Urban Co. yang paling cocok.`,
            }),
          });
          if (res.ok) {
            const d = await res.json();
            if (d.reply) setAiTip(d.reply);
          }
        } catch {
          // fallback to local harmonyNote
        } finally {
          setLoadingAi(false);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const matchedProducts = colorInfo
    ? products
        .filter((p) => colorInfo.keywords.test(`${p.name} ${p.category}`))
        .slice(0, 3)
    : [];
  const displayProducts = matchedProducts.length >= 3 ? matchedProducts : products.slice(0, 3);

  const quickAdd = (p: Product) => {
    const size = Array.isArray(p.sizes_json) && p.sizes_json.length ? p.sizes_json[0] : 'L';
    addItem({
      productId: p.id,
      sku: p.sku,
      name: p.name,
      slug: p.slug,
      size,
      price: Number(p.price),
      imageUrl: p.image_url,
      qty: 1,
    });
    setAddedId(p.id);
    setTimeout(() => setAddedId(''), 2000);
  };

  return (
    <main className="max-w-4xl mx-auto px-4 py-12 space-y-8">
      <div className="rounded-3xl bg-[#141414] text-white p-7 sm:p-10 space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F2C811]/15 text-[#F2C811] text-[11px] font-extrabold uppercase">
          <Palette className="w-3.5 h-3.5" /> AI Color-Match Scanner
        </span>
        <h1 className="text-3xl font-black">Foto Outfit-mu, AI Carikan Pasangan Gear-nya</h1>
        <p className="text-xs sm:text-sm text-neutral-300 max-w-2xl">
          Ambil foto baju, celana, atau sepatu yang sudah kamu punya lewat kamera HP atau galeri. Warna dominan diproses instan di perangkatmu lalu dicocokkan dengan katalog PNP Urban Co.
        </p>
      </div>

      <div className="rounded-3xl bg-white border p-6 sm:p-8 space-y-6">
        <label className="block border-2 border-dashed border-neutral-300 hover:border-black rounded-2xl p-8 text-center cursor-pointer transition bg-neutral-50/70">
          <input type="file" accept="image/*" capture="environment" onChange={analyzeFile} className="hidden" />
          <Camera className="w-10 h-10 mx-auto text-neutral-700" />
          <p className="text-sm font-extrabold mt-3">Tap untuk Ambil Foto / Pilih dari Galeri</p>
          <p className="text-xs text-neutral-500 mt-1">Aman &amp; privat — foto dianalisis warna langsung di browser HP-mu.</p>
        </label>

        {preview && colorInfo && (
          <div className="grid sm:grid-cols-2 gap-5 items-center p-5 rounded-2xl bg-neutral-50 border">
            <img src={preview} alt="Outfit yang dipindai" className="w-full h-56 object-cover rounded-xl border" />
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl border shadow-xs shrink-0" style={{ backgroundColor: colorInfo.hex }} />
                <div>
                  <p className="text-[11px] font-bold uppercase text-neutral-500">Warna Dominan Terdeteksi</p>
                  <p className="text-base font-black">{colorInfo.toneLabel}</p>
                  <p className="text-[11px] font-mono text-neutral-500">{colorInfo.hex}</p>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-white border text-xs leading-relaxed">
                <p className="font-extrabold text-amber-700 flex items-center gap-1.5 mb-1">
                  <Sparkles className="w-3.5 h-3.5" /> Rekomendasi Styling AI
                </p>
                <p className="text-neutral-700">{loadingAi ? 'Menyusun saran padu padan dengan Groq AI...' : aiTip || colorInfo.harmonyNote}</p>
              </div>
            </div>
          </div>
        )}

        {colorInfo && (
          <div className="space-y-4">
            <h2 className="text-lg font-extrabold">Gear PNP Urban Co. Paling Serasi</h2>
            <div className="grid sm:grid-cols-3 gap-4">
              {displayProducts.map((p) => (
                <div key={p.id} className="rounded-2xl border overflow-hidden flex flex-col bg-white">
                  <Link href={`/products/${p.slug}`} className="aspect-[4/3] bg-neutral-100 block overflow-hidden">
                    <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                  </Link>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase text-neutral-400">{p.category}</p>
                      <Link href={`/products/${p.slug}`} className="font-extrabold text-xs hover:underline block mt-0.5">
                        {p.name}
                      </Link>
                      <p className="font-black text-sm mt-1">{fmt(p.price)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => quickAdd(p)}
                      className="w-full py-2 rounded-full bg-[#141414] text-[#F2C811] text-[11px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {addedId === p.id ? <CheckCircle2 className="w-3.5 h-3.5" /> : <ShoppingBag className="w-3.5 h-3.5" />}
                      {addedId === p.id ? 'Masuk Keranjang!' : 'Tambah ke Keranjang'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
