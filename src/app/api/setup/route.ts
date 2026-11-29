import { NextResponse } from 'next/server';
import { ensureSchemaAndSeed } from '@/lib/db';

export async function GET() {
  try {
    const res = await ensureSchemaAndSeed(true);
    return NextResponse.json({ ok: true, ...res });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : 'Setup gagal' }, { status: 500 });
  }
}
