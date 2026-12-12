import { NextResponse } from 'next/server';
import { one, q } from '../../../../../lib/db';
import { currentUser } from '../../../../../lib/auth';

export const runtime = 'nodejs';

export async function POST(req, { params }) {
  try {
    const user = await currentUser();
    if (!user) return NextResponse.json({ error: 'سجّل الدخول الأول.' }, { status: 401 });
    const body = await req.json();
    const reason = String(body.reason || '').trim();
    if (reason.length < 5) return NextResponse.json({ error: 'اكتب سبب النزاع.' }, { status: 400 });

    const order = await one('select * from orders where id = $1', [params.id]);
    if (!order) return NextResponse.json({ error: 'الطلب مش موجود.' }, { status: 404 });
    if (order.buyer_id !== user.id) return NextResponse.json({ error: 'مش مسموح.' }, { status: 403 });
    if (order.status !== 'confirmed') return NextResponse.json({ error: 'النزاع بيتفتح على طلب مؤكد بس.' }, { status: 400 });

    await q(`update orders set status = 'disputed', dispute_reason = $1, dispute_at = now() where id = $2`, [reason, order.id]);
    await q(`insert into order_events (order_id, actor, action, note) values ($1,$2,$3,$4)`, [order.id, user.id, 'dispute', reason]);
    await q(`insert into notifications (user_id, title, body, link) values ($1,$2,$3,$4)`, [
      order.seller_id,
      'نزاع على طلب',
      'المشتري فتح نزاع على "' + order.code + '". الملف اتقفل لحد ما الإدارة تفصل.',
      '/orders/' + order.id
    ]);

    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: 'تعذر فتح النزاع: ' + e.message }, { status: 500 });
  }
}
