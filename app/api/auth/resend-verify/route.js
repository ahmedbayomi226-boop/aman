import { NextResponse } from 'next/server';
import { one } from '../../../../lib/db';
import { currentUser } from '../../../../lib/auth';
import { sendMail, mailLayout, mailConfigured } from '../../../../lib/mail';

export const runtime = 'nodejs';

export async function POST() {
  try {
    const user = await currentUser();
    if (!user) return NextResponse.json({ error: 'سجّل الدخول الأول.' }, { status: 401 });
    if (!mailConfigured()) return NextResponse.json({ error: 'إرسال الإيميلات مش متظبط دلوقتي — كلّم الإدارة.' }, { status: 503 });

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expires = new Date(Date.now() + 15 * 60 * 1000);
    await one('update users set verify_token = $1, verify_expires = $2 where id = $3 returning id', [code, expires, user.id]);
    await sendMail({
      to: user.email,
      subject: 'كود تأكيد حسابك على أمان: ' + code,
      text: 'كود تأكيد حسابك على أمان: ' + code,
      html: mailLayout('كود تأكيد جديد', 'كود التأكيد بتاعك:<div style="font-size:30px;font-weight:800;letter-spacing:6px;color:#0F9FA8;margin:14px 0">' + code + '</div>صالح ١٥ دقيقة.')
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: 'تعذر إرسال الكود: ' + e.message }, { status: 500 });
  }
}
