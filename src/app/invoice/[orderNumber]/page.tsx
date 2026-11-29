'use client';
import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Printer, ArrowLeft } from 'lucide-react';

const fmt = (n: number) => 'Rp ' + Math.round(Number(n || 0)).toLocaleString('id-ID');

interface InvoiceOrder {
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  courier: string;
  voucher_code?: string;
  subtotal: number;
  discount: number;
  tax: number;
  shipping_cost: number;
  grand_total: number;
  payment_method: string;
  payment_status: string;
  order_status: string;
  tracking_number?: string;
  items_json: Array<{ name: string; sku: string; size: string; qty: number; price: number }>;
  created_at: string;
}

export default function InvoicePage() {
  const params = useParams();
  const orderNumber = decodeURIComponent(String(params.orderNumber || ''));
  const [order, setOrder] = useState<InvoiceOrder | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/orders?orderNumber=${encodeURIComponent(orderNumber)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.orders?.length) setOrder(d.orders[0]);
      })
      .finally(() => setLoading(false));
  }, [orderNumber]);

  if (loading) return <div className="p-20 text-center text-sm text-neutral-500">Memuat invoice resmi...</div>;
  if (!order) {
    return (
      <main className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <p className="font-bold text-sm">Invoice untuk nomor pesanan <code>{orderNumber}</code> tidak ditemukan.</p>
        <Link href="/track" className="inline-block px-5 py-2.5 rounded-full bg-[#181818] text-[#F2C811] text-xs font-bold">
          Kembali ke Lacak Pesanan
        </Link>
      </main>
    );
  }

  const isPaid = order.payment_status === 'paid' || ['paid', 'shipped', 'delivered'].includes(order.order_status);

  return (
    <main className="max-w-3xl mx-auto px-4 py-10 space-y-5">
      <div className="flex justify-between items-center print:hidden">
        <Link href={`/track?order=${order.order_number}`} className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-600 hover:text-black">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Lacak Pesanan
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#181818] text-[#F2C811] text-xs font-extrabold uppercase cursor-pointer"
        >
          <Printer className="w-4 h-4" /> Cetak / Simpan PDF
        </button>
      </div>

      <article className="relative rounded-3xl bg-white border border-neutral-200 p-8 sm:p-10 space-y-8 shadow-xs">
        {/* Header Brand & Stempel Status */}
        <div className="flex flex-wrap justify-between items-start gap-4 border-b pb-6">
          <div className="flex items-center gap-3">
            <img src="/images/logo-icon-transparent.png" alt="P&P" className="h-9 w-auto object-contain" />
            <div>
              <p className="font-serif text-2xl font-semibold text-[#181818] leading-none">P&amp;P Urban Co.</p>
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#B45309] font-bold mt-1">Official Tax Invoice</p>
              <p className="text-[11px] text-neutral-500 mt-1">Bandung HQ: Jl. Ir. H. Juanda No. 128 · Tangsel Hub</p>
            </div>
          </div>
          <div className="text-right space-y-1">
            <span
              className={`inline-block px-3.5 py-1 rounded-full text-[11px] font-black uppercase tracking-wider border-2 ${
                isPaid ? 'border-emerald-600 text-emerald-700 bg-emerald-50' : 'border-amber-500 text-amber-700 bg-amber-50'
              }`}
            >
              {isPaid ? 'LUNAS / PAID' : 'MENUNGGU PEMBAYARAN'}
            </span>
            <p className="font-mono font-bold text-sm pt-1">{order.order_number}</p>
            <p className="text-[11px] text-neutral-500">
              Tanggal: {new Date(order.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>

        {/* Info Penerima & Pengiriman */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
          <div className="space-y-1">
            <p className="text-[10px] uppercase tracking-wider font-bold text-neutral-400">Ditagihkan Kepada</p>
            <p className="font-extrabold text-sm">{order.customer_name}</p>
            <p className="text-neutral-600">{order.customer_email}</p>
            <p className="text-neutral-600">WA: {order.customer_phone}</p>
            <p className="text-neutral-600 leading-relaxed pt-1">{order.shipping_address}</p>
          </div>
          <div className="space-y-1 sm:text-right">
            <p className="text-[10px] uppercase tracking-wider font-bold text-neutral-400">Detail Pengiriman</p>
            <p className="font-bold">{order.courier}</p>
            <p className="text-neutral-600">Metode Bayar: <span className="uppercase font-semibold">{order.payment_method}</span></p>
            <p className="text-neutral-600">Nomor Resi: <span className="font-mono font-bold">{order.tracking_number || 'Belum diterbitkan'}</span></p>
            {order.voucher_code && <p className="text-emerald-700 font-bold">Voucher: {order.voucher_code}</p>}
          </div>
        </div>

        {/* Tabel Item */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-y bg-neutral-50 text-neutral-500 uppercase text-[10px]">
                <th className="py-3 px-3">Produk</th>
                <th className="py-3 px-3">Ukuran</th>
                <th className="py-3 px-3 text-center">Qty</th>
                <th className="py-3 px-3 text-right">Harga Satuan</th>
                <th className="py-3 px-3 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {(order.items_json || []).map((it, idx) => (
                <tr key={idx}>
                  <td className="py-3 px-3">
                    <p className="font-bold">{it.name}</p>
                    <p className="text-[10px] font-mono text-neutral-400">{it.sku}</p>
                  </td>
                  <td className="py-3 px-3 font-semibold">{it.size}</td>
                  <td className="py-3 px-3 text-center">{it.qty}</td>
                  <td className="py-3 px-3 text-right">{fmt(it.price)}</td>
                  <td className="py-3 px-3 text-right font-bold">{fmt(it.price * it.qty)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Ringkasan Biaya */}
        <div className="flex justify-end">
          <div className="w-full sm:w-72 space-y-1.5 text-xs">
            <div className="flex justify-between"><span>Subtotal</span><span>{fmt(order.subtotal)}</span></div>
            <div className="flex justify-between text-emerald-700 font-semibold"><span>Diskon</span><span>-{fmt(order.discount)}</span></div>
            <div className="flex justify-between"><span>PPN 11%</span><span>{fmt(order.tax)}</span></div>
            <div className="flex justify-between"><span>Ongkos Kirim</span><span>{Number(order.shipping_cost) === 0 ? 'GRATIS' : fmt(order.shipping_cost)}</span></div>
            <div className="flex justify-between text-base font-black pt-2.5 border-t border-neutral-300">
              <span>Grand Total</span>
              <span>{fmt(order.grand_total)}</span>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t text-[11px] text-neutral-500 flex flex-wrap justify-between gap-2">
          <p>Simpan invoice ini sebagai bukti resmi klaim <strong>Lifetime Warranty</strong> (Outerwear &amp; Bags).</p>
          <p className="font-semibold text-[#181818]">pp-urban-co-store.vercel.app</p>
        </div>
      </article>
    </main>
  );
}
