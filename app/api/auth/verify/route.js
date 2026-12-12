import { NextResponse } from 'next/server';
import { one } from '../../../../lib/db';
import { currentUser } from '../../../../lib/auth';

export const runtime = 'nodejs';

export async function POST(req) {
  try {
    const user = await currentUser();
    if (!user) return NextResponse.json({ error: 'سجّل الدخول الأول.' }, { status: 401 });
    const body = await req.json();
    const code = String(body.code || '').trim();

    const row = await one('select verify_token, verify_expires, email_verified from users where id = $1', [user.id]);
    if (!row) return NextResponse.json({ error: 'الحساب مش موجود.' }, { status: 404 });
    if (row.email_verified) return NextResponse.json({ ok: true, already: true });
    if (!row.verify_token) return NextResponse.json({ error: 'اطلب كود جديد.' }, { status: 400 });
    if (row.verify_expires && new Date(row.verify_expires).getTime() < Date.now()) {
      return NextResponse.json({ error: 'الكود انتهت صلاحيته — اطلب كود جديد.' }, { status: 400 });
    }
    if (code !== row.verify_token) return NextResponse.json({ error: 'الكود غلط.' }, { status: 400 });

    await one('update users set email_verified = true, verify_token = null, verify_expires = null where id = $1 returning id', [user.id]);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: 'تعذر التأكيد: ' + e.message }, { status: 500 });
  }
}
