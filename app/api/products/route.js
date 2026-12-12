import { NextResponse } from 'next/server';
import { one } from '../../../lib/db';
import { currentUser } from '../../../lib/auth';

export const runtime = 'nodejs';

export async function POST(req) {
  try {
    const user = await currentUser();
    if (!user) return NextResponse.json({ error: 'سجّل الدخول الأول.' }, { status: 401 });
    if (!user.email_verified) return NextResponse.json({ error: 'أكد إيميلك الأول عشان تنشر منتج.' }, { status: 403 });

    const body = await req.json();
    const title = String(body.title || '').trim();
    const description = String(body.description || '').trim();
    const price = Number(body.price);
    const coverPath = String(body.coverPath || '');
    const previewPath = body.previewPath ? String(body.previewPath) : null;
    const filePath = String(body.filePath || '');
    const fileName = String(body.fileName || 'file');
    const fileSize = Number(body.fileSize || 0);

    if (title.length < 3) return NextResponse.json({ error: 'اسم المنتج قصير.' }, { status: 400 });
    if (description.length < 10) return NextResponse.json({ error: 'اكتب وصف أطول للمنتج.' }, { status: 400 });
    if (!price || price <= 0 || price > 1000000) return NextResponse.json({ error: 'السعر غير صحيح.' }, { status: 400 });

    const ownPrefix = (kind) => kind + '/' + user.id + '/';
    if (!coverPath.startsWith(ownPrefix('cover'))) return NextResponse.json({ error: 'صورة الغلاف غير صحيحة.' }, { status: 400 });
    if (!filePath.startsWith(ownPrefix('file'))) return NextResponse.json({ error: 'ملف المنتج غير صحيح.' }, { status: 400 });
    if (previewPath && !previewPath.startsWith(ownPrefix('preview'))) {
      return NextResponse.json({ error: 'ملف المعاينة غير صحيح.' }, { status: 400 });
    }

    const product = await one(
      `insert into products (seller_id, title, description, price, cover_path, preview_path, file_path, file_name, file_size)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id`,
      [user.id, title, description, price, coverPath, previewPath, filePath, fileName, fileSize]
    );

    return NextResponse.json({ ok: true, productId: product.id });
  } catch (e) {
    return NextResponse.json({ error: 'تعذر إنشاء المنتج: ' + e.message }, { status: 500 });
  }
}
