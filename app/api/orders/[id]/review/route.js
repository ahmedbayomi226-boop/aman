import { NextResponse } from 'next/server';
import { one, q } from '../../../../../lib/db';
import { currentUser } from '../../../../../lib/auth';

export const runtime = 'nodejs';

export async function POST(req, { params }) {
  try {
    const user = await currentUser();
    if (!user) return NextResponse.json({ error: 'سجّل الدخول الأول.' }, { status: 401 });
    const body = await req.json();
    const rating = Number(body.rating);
    const comment = String(body.comment || '').trim().slice(0, 1000);
    if (!rating || rating < 1 || rating > 5) return NextResponse.json({ error: 'التقييم من ١ لـ ٥.' }, { status: 400 });

    const order = await one('select * from orders where id = $1', [params.id]);
    if (!order) return NextResponse.json({ error: 'الطلب مش موجود.' }, { status: 404 });
    if (order.buyer_id !== user.id) return NextResponse.json({ error: 'مش مسموح.' }, { status: 403 });
    if (order.status !== 'confirmed') return NextResponse.json({ error: 'التقييم بعد إتمام الطلب.' }, { status: 400 });

    const exists = await one('select id from reviews where order_id = $1', [order.id]);
    if (exists) return NextResponse.json({ error: 'قيّمت الطلب ده قبل كده.' }, { status: 400 });

    await q(
      `insert into reviews (order_id, product_id, buyer_id, rating, comment) values ($1,$2,$3,$4,$5)`,
      [order.id, order.product_id, user.id, rating, comment || null]
    );

    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: 'تعذر حفظ التقييم: ' + e.message }, { status: 500 });
  }
}
