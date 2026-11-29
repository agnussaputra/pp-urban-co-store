import React from 'react';
import Link from 'next/link';
import { ShieldCheck, CloudRain, Compass, MapPin } from 'lucide-react';

export default function AboutPage() {
  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <section className="rounded-3xl bg-[#141414] text-white p-8 sm:p-12 space-y-4">
        <span className="px-3 py-1 rounded-full bg-[#F2C811] text-black text-[11px] font-extrabold uppercase tracking-wider">TENTANG P&amp;P URBAN CO.</span>
        <h1 className="text-3xl sm:text-5xl font-black tracking-tight">LINKED IN STYLE.<br />DARI JALANAN KOTA KE JALUR ALAM.</h1>
        <p className="text-sm text-neutral-300 leading-relaxed max-w-2xl">
          P&amp;P Urban Co. lahir untuk menjembatani gaya streetwear urban harian dengan ketangguhan perlengkapan outdoor. Setiap jahitan jaket tahan air, tas Cordura 1000D, hingga apparel utilitas dirancang agar awet dipakai bertahun-tahun dan didukung layanan purna jual Lifetime Warranty.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-3xl bg-white border p-6 space-y-2">
          <CloudRain className="w-6 h-6 text-[#CA8A04]" />
          <h2 className="font-extrabold text-base">Material Teknis Teruji</h2>
          <p className="text-xs text-neutral-600 leading-relaxed">Menggunakan Taslan Crinkle 2.5-layer waterproof 10.000mm, Cordura 1000D anti-abrasi, dan resleting YKK AquaGuard.</p>
        </div>
        <div className="rounded-3xl bg-white border p-6 space-y-2">
          <ShieldCheck className="w-6 h-6 text-[#CA8A04]" />
          <h2 className="font-extrabold text-base">Lifetime Warranty Resmi</h2>
          <p className="text-xs text-neutral-600 leading-relaxed">Gratis perbaikan jahitan, resleting, dan buckle untuk kategori Outerwear &amp; Bags selama produk masih dapat direparasi.</p>
        </div>
        <div className="rounded-3xl bg-white border p-6 space-y-2">
          <Compass className="w-6 h-6 text-[#CA8A04]" />
          <h2 className="font-extrabold text-base">Produksi Lokal Berkualitas</h2>
          <p className="text-xs text-neutral-600 leading-relaxed">Dirancang dan diproduksi bersama pengrajin konveksi teknis pilihan di Bandung dan Tangerang Selatan.</p>
        </div>
      </section>

      <section className="rounded-3xl bg-white border p-6 sm:p-8 space-y-4">
        <h2 className="font-extrabold text-xl">Panduan Ukuran Outerwear &amp; Apparel (cm)</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b bg-neutral-50 text-neutral-500 uppercase">
                <th className="py-3 px-4">Ukuran</th>
                <th className="py-3 px-4">Lebar Dada (cm)</th>
                <th className="py-3 px-4">Panjang Badan (cm)</th>
                <th className="py-3 px-4">Panjang Lengan (cm)</th>
                <th className="py-3 px-4">Rekomendasi BB</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              <tr><td className="py-3 px-4 font-bold">S</td><td className="py-3 px-4">54</td><td className="py-3 px-4">68</td><td className="py-3 px-4">60</td><td className="py-3 px-4">48 – 58 kg</td></tr>
              <tr><td className="py-3 px-4 font-bold">M</td><td className="py-3 px-4">56</td><td className="py-3 px-4">70</td><td className="py-3 px-4">62</td><td className="py-3 px-4">58 – 68 kg</td></tr>
              <tr><td className="py-3 px-4 font-bold">L</td><td className="py-3 px-4">59</td><td className="py-3 px-4">73</td><td className="py-3 px-4">64</td><td className="py-3 px-4">68 – 78 kg</td></tr>
              <tr><td className="py-3 px-4 font-bold">XL</td><td className="py-3 px-4">62</td><td className="py-3 px-4">75</td><td className="py-3 px-4">66</td><td className="py-3 px-4">78 – 92 kg</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-neutral-500">*Toleransi ukuran jahitan ±1–2 cm. Untuk layering hoodie di dalam jaket, disarankan naik 1 ukuran.</p>
      </section>

      <section className="rounded-3xl bg-white border p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <p className="text-xs font-extrabold uppercase text-[#CA8A04] flex items-center gap-1.5"><MapPin className="w-4 h-4" /> Flagship &amp; Workshop</p>
          <p className="text-sm font-bold">Bandung HQ: Jl. Ir. H. Juanda No. 128 · Tangsel Hub: Jl. Raya Puspiptek No. 45</p>
          <p className="text-xs text-neutral-500">Buka setiap hari pukul 10.00 – 21.00 WIB (tersedia Click &amp; Collect gratis ongkir).</p>
        </div>
        <Link href="/collections" className="px-6 py-3 rounded-full bg-[#141414] text-[#F2C811] text-xs font-extrabold uppercase shrink-0">
          Lihat Katalog →
        </Link>
      </section>
    </main>
  );
}
