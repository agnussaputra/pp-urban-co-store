import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { hasDatabase } from '@/lib/db';

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({ user, dbConnected: hasDatabase() });
}
