import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { one, q } from '../../../../../lib/db';
import { currentUser } from '../../../../../lib/auth';
import { baseUrl } from '../../../../../lib/mail';

export const runtime = 'nodejs';

export async function POST(req, { params }) {
  try {
    const admin = await currentUser();
    if (!admin) return NextResponse.json({ error: 'سجّل الدخول الأول.' }, { status: 401 });
    if (!admin.is_admin) return NextResponse.json({ error: 'مش مسموح.' }, { status: 403 });

    const body = await req.json();
    const action = String(body.action || '');
    const user = await one('select id, email, name, email_verified from users where id = $1', [params.id]);
    if (!user) return NextResponse.json({ error: 'المستخدم مش موجود.' }, { status: 404 });

    if (action === 'approve') {
      await one('update users set email_verified = true, verify_token = null, verify_expires = null where id = $1 returning id', [user.id]);
      await q('insert into notifications (user_id, title, body, link) values ($1,$2,$3,$4)', [
        user.id,
        'تم تفعيل حسابك',
        'حسابك على أمان اتفعّل. تقدر تشتري وتبيع دلوقتي.',
        '/dashboard'
      ]);
      return NextResponse.json({ ok: true });
    }

    if (action === 'unapprove') {
      await one('update users set email_verified = false where id = $1 returning id', [user.id]);
      return NextResponse.json({ ok: true });
    }

    if (action === 'reset_link') {
      const token = crypto.randomBytes(32).toString('hex');
      const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
      await one('update users set reset_token = $1, reset_expires = $2 where id = $3 returning id', [token, expires, user.id]);
      const link = baseUrl(req) + '/reset?token=' + token;
      return NextResponse.json({ ok: true, link, email: user.email });
    }

    return NextResponse.json({ error: 'إجراء غير معروف.' }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ error: 'تعذر التنفيذ: ' + e.message }, { status: 500 });
  }
}
