export interface ShippingZone {
  id: string;
  label: string;
  baseRate: number;
  eta: string;
}

export const SHIPPING_ZONES: ShippingZone[] = [
  { id: 'jabodetabek', label: 'Jabodetabek (Depok, Jakarta, Bogor, Tangerang, Bekasi)', baseRate: 12000, eta: '1–2 hari' },
  { id: 'jabar_banten', label: 'Jawa Barat & Banten (Bandung, Cirebon, Serang, dll.)', baseRate: 15000, eta: '2–3 hari' },
  { id: 'jateng_diy', label: 'Jawa Tengah & DI Yogyakarta', baseRate: 18000, eta: '2–4 hari' },
  { id: 'jatim_bali', label: 'Jawa Timur & Bali', baseRate: 22000, eta: '3–4 hari' },
  { id: 'sumatera', label: 'Pulau Sumatera', baseRate: 28000, eta: '3–5 hari' },
  { id: 'kalimantan_sulawesi', label: 'Kalimantan & Sulawesi', baseRate: 36000, eta: '4–6 hari' },
  { id: 'timur', label: 'Nusa Tenggara, Maluku & Papua', baseRate: 48000, eta: '5–8 hari' },
];

export const FREE_SHIPPING_MIN = 400000;

export function calculateShippingCost(zoneId: string, courier: string, subtotal: number): number {
  if (courier.includes('Click & Collect')) return 0;
  if (subtotal >= FREE_SHIPPING_MIN && !courier.includes('YES') && !courier.includes('Express')) return 0;
  const zone = SHIPPING_ZONES.find((z) => z.id === zoneId) || SHIPPING_ZONES[0];
  const multiplier = courier.includes('YES') || courier.includes('Express') ? 1.6 : 1;
  const raw = Math.round((zone.baseRate * multiplier) / 1000) * 1000;
  if (subtotal >= FREE_SHIPPING_MIN) {
    // Express gets subsidized by base rate when over free shipping threshold
    return Math.max(0, raw - zone.baseRate);
  }
  return raw;
}
