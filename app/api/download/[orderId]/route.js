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

    const order = await one(
      `select o.*, p.file_path, p.file_name, p.seller_id from orders o join products p on p.id = o.product_id where o.id = $1`,
      [params.orderId]
    );
    if (!order) return NextResponse.json({ error: 'الطلب مش موجود.' }, { status: 404 });
    if (order.buyer_id !== user.id) return NextResponse.json({ error: 'الملف ده لمشتري الطلب بس.' }, { status: 403 });
    if (order.status !== 'confirmed') {
      return NextResponse.json({ error: 'الملف مقفول — بيتفتح بعد تأكيد الدفع.' }, { status: 403 });
    }

    const url = await createDownloadUrl(PRIVATE_BUCKET, order.file_path, 120);
    const withName = url + (url.includes('?') ? '&' : '?') + 'download=' + encodeURIComponent(order.file_name || 'file');
    return NextResponse.redirect(withName, 302);
  } catch (e) {
    return NextResponse.json({ error: 'تعذر تجهيز الملف: ' + e.message }, { status: 500 });
  }
}
