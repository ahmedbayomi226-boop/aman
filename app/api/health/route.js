import { NextResponse } from 'next/server';
import { one } from '../../../lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const row = await one('select now() as now');
    return NextResponse.json({ ok: true, db: true, now: row.now });
  } catch (e) {
    return NextResponse.json({ ok: false, db: false, error: e.message }, { status: 500 });
  }
}
