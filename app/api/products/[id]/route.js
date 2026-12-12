import { NextResponse } from 'next/server';
import { one } from '../../../../lib/db';
import { currentUser } from '../../../../lib/auth';
import { removeObject, PUBLIC_BUCKET, PRIVATE_BUCKET } from '../../../../lib/storage';

export const runtime = 'nodejs';

async function loadOwned(params, user) {
  const product = await one('select * from products where id = $1', [params.id]);
  if (!product) return { error: 'المنتج مش موجود.', status: 404 };
  if (product.seller_id !== user.id && !user.is_admin) return { error: 'مش مسموح.', status: 403 };
  return { product };
}

export async function PATCH(req, { params }) {
  try {
    const user = await currentUser();
    if (!user) return NextResponse.json({ error: 'سجّل الدخول الأول.' }, { status: 401 });
    const { product, error, status } = await loadOwned(params, user);
    if (error) return NextResponse.json({ error }, { status });

    const body = await req.json();
    const title = body.title !== undefined ? String(body.title).trim() : product.title;
    const description = body.description !== undefined ? String(body.description).trim() : product.description;
    const price = body.price !== undefined ? Number(body.price) : Number(product.price);
    const statusVal = body.status !== undefined ? String(body.status) : product.status;

    if (title.length < 3) return NextResponse.json({ error: 'اسم المنتج قصير.' }, { status: 400 });
    if (description.length < 10) return NextResponse.json({ error: 'اكتب وصف أطول للمنتج.' }, { status: 400 });
    if (!price || price <= 0 || price > 1000000) return NextResponse.json({ error: 'السعر غير صحيح.' }, { status: 400 });
    if (!['active', 'hidden'].includes(statusVal)) return NextResponse.json({ error: 'حالة غير صحيحة.' }, { status: 400 });

    let coverPath = product.cover_path;
    let previewPath = product.preview_path;
    const ownPrefix = (kind) => kind + '/' + product.seller_id + '/';
    if (body.coverPath) {
      if (!String(body.coverPath).startsWith(ownPrefix('cover'))) return NextResponse.json({ error: 'صورة الغلاف غير صحيحة.' }, { status: 400 });
      coverPath = String(body.coverPath);
    }
    if (body.previewPath !== undefined) {
      if (body.previewPath === null || body.previewPath === '') previewPath = null;
      else if (String(body.previewPath).startsWith(ownPrefix('preview'))) previewPath = String(body.previewPath);
      else return NextResponse.json({ error: 'ملف المعاينة غير صحيح.' }, { status: 400 });
    }

    await one(
      `update products set title = $1, description = $2, price = $3, status = $4, cover_path = $5, preview_path = $6
       where id = $7 returning id`,
      [title, description, price, statusVal, coverPath, previewPath, product.id]
    );
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: 'تعذر التعديل: ' + e.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const user = await currentUser();
    if (!user) return NextResponse.json({ error: 'سجّل الدخول الأول.' }, { status: 401 });
    const { product, error, status } = await loadOwned(params, user);
    if (error) return NextResponse.json({ error }, { status });

    const orders = await one('select count(*)::int as c from orders where product_id = $1', [product.id]);
    if (orders && orders.c > 0) {
      await one("update products set status = 'hidden' where id = $1 returning id", [product.id]);
      return NextResponse.json({ ok: true, hidden: true, reason: 'فيه طلبات على المنتج، فاتخفى بدل ما يتمسح.' });
    }

    await one('delete from products where id = $1', [product.id]);
    if (product.cover_path) await removeObject(PUBLIC_BUCKET, product.cover_path);
    if (product.preview_path) await removeObject(PUBLIC_BUCKET, product.preview_path);
    if (product.file_path) await removeObject(PRIVATE_BUCKET, product.file_path);
    return NextResponse.json({ ok: true, deleted: true });
  } catch (e) {
    return NextResponse.json({ error: 'تعذر الحذف: ' + e.message }, { status: 500 });
  }
}
