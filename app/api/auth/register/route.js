import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { one } from '../../../../lib/db';
import { hashPassword, createSessionValue, SESSION_COOKIE, SESSION_MAX_AGE } from '../../../../lib/auth';
import { sendMail, mailLayout, mailConfigured } from '../../../../lib/mail';

export const runtime = 'nodejs';

export async function POST(req) {
  try {
    const body = await req.json();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const phone = String(body.phone || '').trim();

    if (name.length < 2) return NextResponse.json({ error: 'اكتب اسمك.' }, { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: 'الإيميل مش صحيح.' }, { status: 400 });
    if (password.length < 6) return NextResponse.json({ error: 'كلمة السر لازم ٦ حروف على الأقل.' }, { status: 400 });

    const existing = await one('select id from users where lower(email) = $1', [email]);
    if (existing) return NextResponse.json({ error: 'الإيميل ده مسجل قبل كده — جرّب تدخل.' }, { status: 400 });

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expires = new Date(Date.now() + 15 * 60 * 1000);

    const user = await one(
      `insert into users (email, password_hash, name, phone, email_verified, verify_token, verify_expires)
       values ($1, $2, $3, $4, false, $5, $6) returning id, name, email, is_admin`,
      [email, hashPassword(password), name, phone || null, code, expires]
    );

    let mailSent = false;
    if (mailConfigured()) {
      try {
        await sendMail({
          to: email,
          subject: 'كود تأكيد حسابك على أمان: ' + code,
          text: 'كود تأكيد حسابك على أمان: ' + code + '\nصالح ١٥ دقيقة.',
          html: mailLayout(
            'أكد إيميلك',
            'كود التأكيد بتاعك هو:<div style="font-size:30px;font-weight:800;letter-spacing:6px;color:#0F9FA8;margin:14px 0">' +
              code +
              '</div>الكود صالح ١٥ دقيقة. لو مش إنت اللي عملت الحساب، تجاهل الرسالة.'
          )
        });
        mailSent = true;
      } catch (e) {}
    }

    const res = NextResponse.json({ ok: true, needsVerify: true, mailSent, redirect: '/verify' });
    res.cookies.set(SESSION_COOKIE, createSessionValue(user.id), {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: SESSION_MAX_AGE
    });
    return res;
  } catch (e) {
    return NextResponse.json({ error: 'حصل خطأ في التسجيل: ' + e.message }, { status: 500 });
  }
}
