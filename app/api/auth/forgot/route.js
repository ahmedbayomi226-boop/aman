import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { one } from '../../../../lib/db';
import { sendMail, mailLayout, mailConfigured, baseUrl } from '../../../../lib/mail';

export const runtime = 'nodejs';

export async function POST(req) {
  try {
    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: 'الإيميل مش صحيح.' }, { status: 400 });
    if (!mailConfigured()) return NextResponse.json({ error: 'إرسال الإيميلات مش متظبط دلوقتي — كلّم الإدارة.' }, { status: 503 });

    const user = await one('select id, name from users where lower(email) = $1', [email]);
    if (user) {
      const token = crypto.randomBytes(32).toString('hex');
      const expires = new Date(Date.now() + 60 * 60 * 1000);
      await one('update users set reset_token = $1, reset_expires = $2 where id = $3 returning id', [token, expires, user.id]);
      const link = baseUrl(req) + '/reset?token=' + token;
      try {
        await sendMail({
          to: email,
          subject: 'إعادة تعيين كلمة السر — أمان',
          text: 'لينك إعادة تعيين كلمة السر: ' + link + '\nصالح ساعة واحدة.',
          html: mailLayout('إعادة تعيين كلمة السر', 'دوس على الزرار ده عشان تحدد كلمة سر جديدة:<div style="margin:20px 0"><a href="' + link + '" style="background:#0F9FA8;color:#fff;text-decoration:none;padding:12px 22px;border-radius:12px;font-weight:700;display:inline-block">إعادة تعيين كلمة السر</a></div>اللينك صالح ساعة واحدة. لو مش إنت اللي طلبت، تجاهل الرسالة.')
        });
      } catch (e) {}
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: 'تعذر إرسال اللينك: ' + e.message }, { status: 500 });
  }
}
