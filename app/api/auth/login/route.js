import { NextResponse } from 'next/server';
import { one } from '../../../../lib/db';
import { verifyPassword, createSessionValue, SESSION_COOKIE, SESSION_MAX_AGE } from '../../../../lib/auth';

export const runtime = 'nodejs';

export async function POST(req) {
  try {
    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const user = await one('select id, name, email, password_hash, is_admin, email_verified from users where lower(email) = $1', [email]);
    if (!user || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json({ error: 'الإيميل أو كلمة السر غلط.' }, { status: 401 });
    }
    const target = !user.email_verified ? '/verify' : user.is_admin ? '/admin' : '/dashboard';
    const res = NextResponse.json({ ok: true, redirect: target });
    res.cookies.set(SESSION_COOKIE, createSessionValue(user.id), {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: SESSION_MAX_AGE
    });
    return res;
  } catch (e) {
    return NextResponse.json({ error: 'حصل خطأ في الدخول: ' + e.message }, { status: 500 });
  }
}
