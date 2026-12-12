import { NextResponse } from 'next/server';
import { one } from '../../../lib/db';
import { currentUser } from '../../../lib/auth';

export const runtime = 'nodejs';

export async function POST(req) {
  try {
    const user = await currentUser();
    if (!user) return NextResponse.json({ error: 'سجّل الدخول الأول.' }, { status: 401 });
    const body = await req.json();
    const name = String(body.name || '').trim();
    const phone = String(body.phone || '').trim();
    if (name.length < 2) return NextResponse.json({ error: 'اكتب اسمك.' }, { status: 400 });
    await one('update users set name = $1, phone = $2 where id = $3 returning id', [name, phone || null, user.id]);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: 'تعذر الحفظ: ' + e.message }, { status: 500 });
  }
}
