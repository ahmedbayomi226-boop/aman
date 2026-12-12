import { NextResponse } from 'next/server';
import { one } from '../../../../lib/db';
import { hashPassword } from '../../../../lib/auth';

export const runtime = 'nodejs';

export async function POST(req) {
  try {
    const body = await req.json();
    const token = String(body.token || '').trim();
    const password = String(body.password || '');
    if (token.length < 20) return NextResponse.json({ error: 'لينك غير صحيح.' }, { status: 400 });
    if (password.length < 6) return NextResponse.json({ error: 'كلمة السر لازم ٦ حروف على الأقل.' }, { status: 400 });

    const user = await one('select id, reset_expires from users where reset_token = $1', [token]);
    if (!user) return NextResponse.json({ error: 'اللينك غير صحيح أو مستخدم قبل كده.' }, { status: 400 });
    if (user.reset_expires && new Date(user.reset_expires).getTime() < Date.now()) {
      return NextResponse.json({ error: 'اللينك انتهت صلاحيته — اطلب واحد جديد.' }, { status: 400 });
    }

    await one('update users set password_hash = $1, reset_token = null, reset_expires = null where id = $2 returning id', [hashPassword(password), user.id]);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: 'تعذر تغيير كلمة السر: ' + e.message }, { status: 500 });
  }
}
