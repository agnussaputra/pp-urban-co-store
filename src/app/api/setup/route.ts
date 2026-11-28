import { NextResponse } from 'next/server';
import { ensureSchemaAndSeed } from '@/lib/db';

export async function GET() {
  try {
    const result = await ensureSchemaAndSeed();
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : 'Setup gagal' }, { status: 500 });
  }
}
