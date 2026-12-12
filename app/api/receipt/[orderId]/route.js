import { NextResponse } from 'next/server';
import { one } from '../../../../lib/db';
import { currentUser } from '../../../../lib/auth';
import { createDownloadUrl, PRIVATE_BUCKET } from '../../../../lib/storage';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req, { params }) {
  try {
    const user = await currentUser();
    if (!user) return NextResponse.json({ error: 'سجّل الدخول الأول.' }, { status: 401 });

    const order = await one('select * from orders where id = $1', [params.orderId]);
    if (!order) return NextResponse.json({ error: 'الطلب مش موجود.' }, { status: 404 });

    const allowed = user.is_admin || order.buyer_id === user.id;
    if (!allowed) return NextResponse.json({ error: 'مش مسموح.' }, { status: 403 });

    const url = await createDownloadUrl(PRIVATE_BUCKET, order.receipt_path, 300);
    return NextResponse.redirect(url, 302);
  } catch (e) {
    return NextResponse.json({ error: 'تعذر عرض الإثبات: ' + e.message }, { status: 500 });
  }
}
