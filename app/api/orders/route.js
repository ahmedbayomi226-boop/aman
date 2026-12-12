import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { one, q } from '../../../lib/db';
import { currentUser } from '../../../lib/auth';
import { DEMO_MODE } from '../../../lib/demo';

export const runtime = 'nodejs';

function code() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i++) out += alphabet[bytes[i] % alphabet.length];
  return 'AMN-' + out;
}

export async function POST(req) {
  try {
    if (DEMO_MODE) return NextResponse.json({ error: 'الدفع متوقف — دي نسخة تجريبية ومفيش استلام فلوس.' }, { status: 403 });
    const user = await currentUser();
    if (!user) return NextResponse.json({ error: 'سجّل الدخول الأول.' }, { status: 401 });
    if (!user.email_verified) return NextResponse.json({ error: 'أكد إيميلك الأول عشان تشتري.' }, { status: 403 });

    const body = await req.json();
    const productId = String(body.productId || '');
    const method = String(body.method || '');
    const transferRef = String(body.transferRef || '').trim();
    const receiptPath = String(body.receiptPath || '');

    if (!['orange', 'instapay'].includes(method)) return NextResponse.json({ error: 'اختار طريقة دفع.' }, { status: 400 });
    if (transferRef.length < 3) return NextResponse.json({ error: 'اكتب رقم العملية.' }, { status: 400 });
    if (!receiptPath.startsWith('receipt/' + user.id + '/')) return NextResponse.json({ error: 'صورة التحويل غير صحيحة.' }, { status: 400 });

    const product = await one('select * from products where id = $1', [productId]);
    if (!product || product.status !== 'active') return NextResponse.json({ error: 'المنتج مش متاح.' }, { status: 404 });
    if (product.seller_id === user.id) return NextResponse.json({ error: 'مش ممكن تشتري منتجك.' }, { status: 400 });

    const existing = await one(
      `select id from orders where product_id = $1 and buyer_id = $2 and status in ('pending','confirmed')`,
      [productId, user.id]
    );
    if (existing) return NextResponse.json({ error: 'عندك طلب مفتوح على المنتج ده بالفعل.' }, { status: 400 });

    const order = await one(
      `insert into orders (code, product_id, buyer_id, seller_id, amount, method, transfer_ref, receipt_path)
       values ($1,$2,$3,$4,$5,$6,$7,$8) returning id`,
      [code(), productId, user.id, product.seller_id, product.price, method, transferRef, receiptPath]
    );

    await q(
      `insert into notifications (user_id, title, body, link) values ($1,$2,$3,$4)`,
      [product.seller_id, 'طلب جديد على منتجك', 'حد اشترى "' + product.title + '" — المبلغ في انتظار تأكيد الإدارة.', '/orders/' + order.id]
    );

    return NextResponse.json({ ok: true, orderId: order.id });
  } catch (e) {
    return NextResponse.json({ error: 'تعذر إنشاء الطلب: ' + e.message }, { status: 500 });
  }
}
