import { NextResponse } from 'next/server';
import { one, q } from '../../../../../lib/db';
import { currentUser } from '../../../../../lib/auth';

export const runtime = 'nodejs';

export async function POST(req, { params }) {
  try {
    const user = await currentUser();
    if (!user) return NextResponse.json({ error: 'سجّل الدخول الأول.' }, { status: 401 });
    if (!user.is_admin) return NextResponse.json({ error: 'مش مسموح.' }, { status: 403 });

    const body = await req.json();
    const action = String(body.action || '');
    const note = String(body.note || '').trim().slice(0, 500);

    const order = await one(
      `select o.*, p.title from orders o join products p on p.id = o.product_id where o.id = $1`,
      [params.id]
    );
    if (!order) return NextResponse.json({ error: 'الطلب مش موجود.' }, { status: 404 });

    if (action === 'confirm') {
      if (order.status !== 'pending') return NextResponse.json({ error: 'الطلب مش في انتظار المراجعة.' }, { status: 400 });
      await q(`update orders set status = 'confirmed', confirmed_at = now(), admin_note = $1 where id = $2`, [note || null, order.id]);
      await q(`insert into order_events (order_id, actor, action, note) values ($1,$2,'confirm',$3)`, [order.id, user.id, note || null]);
      await q(`insert into notifications (user_id, title, body, link) values ($1,$2,$3,$4)`, [
        order.buyer_id,
        'تم تأكيد طلبك — الملف متاح',
        'التحويل اتأكد. تقدر تنزّل "' + order.title + '" دلوقتي.',
        '/orders/' + order.id
      ]);
      await q(`insert into notifications (user_id, title, body, link) values ($1,$2,$3,$4)`, [
        order.seller_id,
        'تم تحصيل طلب',
        'طلب "' + order.code + '" اتأكد. المبلغ محجوز عند أمان لحد تحويله لك.',
        '/orders/' + order.id
      ]);
      return NextResponse.json({ ok: true });
    }

    if (action === 'reject') {
      if (order.status !== 'pending') return NextResponse.json({ error: 'الطلب مش في انتظار المراجعة.' }, { status: 400 });
      await q(`update orders set status = 'rejected', admin_note = $1 where id = $2`, [note || 'التحويل مش مطابق.', order.id]);
      await q(`insert into order_events (order_id, actor, action, note) values ($1,$2,'reject',$3)`, [order.id, user.id, note || null]);
      await q(`insert into notifications (user_id, title, body, link) values ($1,$2,$3,$4)`, [
        order.buyer_id,
        'الطلب اترفض',
        'تحويل "' + order.code + '" مش مطابق: ' + (note || 'التحويل مش مطابق.'),
        '/orders/' + order.id
      ]);
      return NextResponse.json({ ok: true });
    }

    if (action === 'payout') {
      if (order.status !== 'confirmed') return NextResponse.json({ error: 'الطلب لازم يكون مؤكد الأول.' }, { status: 400 });
      await q(`update orders set payout_status = 'paid', paid_at = now() where id = $1`, [order.id]);
      await q(`insert into order_events (order_id, actor, action, note) values ($1,$2,'payout',$3)`, [order.id, user.id, note || null]);
      await q(`insert into notifications (user_id, title, body, link) values ($1,$2,$3,$4)`, [
        order.seller_id,
        'تم تحويل المبلغ لك',
        'مبلغ طلب "' + order.code + '" اتحوّل لك.',
        '/orders/' + order.id
      ]);
      return NextResponse.json({ ok: true });
    }

    if (action === 'reopen') {
      if (order.status !== 'disputed') return NextResponse.json({ error: 'مفيش نزاع على الطلب ده.' }, { status: 400 });
      await q(`update orders set status = 'confirmed', admin_note = $1 where id = $2`, [note || 'النزاع اتحل لصالح المشتري — الملف مفتوح.', order.id]);
      await q(`insert into order_events (order_id, actor, action, note) values ($1,$2,'reopen',$3)`, [order.id, user.id, note || null]);
      await q(`insert into notifications (user_id, title, body, link) values ($1,$2,$3,$4)`, [
        order.buyer_id,
        'النزاع اتحل — الملف مفتوح',
        'الإدارة راجعت النزاع على "' + order.title + '" وفتحت الملف لك تاني.',
        '/orders/' + order.id
      ]);
      return NextResponse.json({ ok: true });
    }

    if (action === 'refund') {
      if (order.status !== 'disputed' && order.status !== 'confirmed') {
        return NextResponse.json({ error: 'الطلب مش قابل للاسترجاع.' }, { status: 400 });
      }
      await q(`update orders set status = 'refunded', admin_note = $1 where id = $2`, [note || 'المبلغ اترجع للمشتري.', order.id]);
      await q(`insert into order_events (order_id, actor, action, note) values ($1,$2,'refund',$3)`, [order.id, user.id, note || null]);
      await q(`insert into notifications (user_id, title, body, link) values ($1,$2,$3,$4)`, [
        order.buyer_id,
        'تم استرجاع المبلغ',
        'المبلغ هيرجع لك والمف اتقفل بعد قرار الإدارة في "' + order.title + '".',
        '/orders/' + order.id
      ]);
      await q(`insert into notifications (user_id, title, body, link) values ($1,$2,$3,$4)`, [
        order.seller_id,
        'طلب اتسترجع',
        'طلب "' + order.code + '" اتسترجع للمشتري بعد النزاع.',
        '/orders/' + order.id
      ]);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'إجراء غير معروف.' }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ error: 'تعذر تنفيذ الإجراء: ' + e.message }, { status: 500 });
  }
}
