import { ZodError } from 'zod';

export function formatFriendlyError(err: unknown, fallback = 'Terjadi kesalahan, silakan periksa kembali data yang diisi.'): string {
  if (err instanceof ZodError) {
    const messages = err.issues.map((issue) => issue.message);
    return Array.from(new Set(messages)).join(' • ');
  }
  if (err instanceof Error) {
    const msg = err.message || '';
    if (msg.includes('duplicate key') || msg.includes('unique')) {
      if (msg.includes('email')) return 'Email ini sudah terdaftar. Silakan gunakan email lain atau langsung login.';
      if (msg.includes('sku')) return 'Kode SKU ini sudah dipakai produk lain. Gunakan kode SKU yang berbeda.';
      return 'Data tersebut sudah terdaftar sebelumnya.';
    }
    if (msg.trim().startsWith('[') && msg.includes('"code"')) {
      return fallback;
    }
    return msg || fallback;
  }
  return fallback;
}
