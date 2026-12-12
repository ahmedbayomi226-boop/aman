import { NextResponse } from 'next/server';
import { q } from '../../../../lib/db';
import { currentUser } from '../../../../lib/auth';

export const runtime = 'nodejs';

export async function POST(req) {
  try {
    const user = await currentUser();
    if (!user) return NextResponse.json({ error: 'سجّل الدخول الأول.' }, { status: 401 });
    if (!user.is_admin) return NextResponse.json({ error: 'مش مسموح.' }, { status: 403 });

    const body = await req.json();
    const entries = {
      pay_orange: String(body.pay_orange || '').trim(),
      pay_instapay: String(body.pay_instapay || '').trim(),
      pay_name: String(body.pay_name || '').trim()
    };

    for (const [key, value] of Object.entries(entries)) {
      await q(
        `insert into settings (key, value) values ($1,$2)
         on conflict (key) do update set value = excluded.value`,
        [key, value]
      );
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: 'تعذر الحفظ: ' + e.message }, { status: 500 });
  }
}
