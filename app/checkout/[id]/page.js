import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { one, q } from '../../../lib/db';
import { currentUser } from '../../../lib/auth';
import { publicUrl } from '../../../lib/storage';
import { money } from '../../../lib/format';
import CheckoutForm from '../../../components/CheckoutForm';
import { DEMO_MODE } from '../../../lib/demo';

export const dynamic = 'force-dynamic';

export default async function CheckoutPage({ params }) {
  const user = await currentUser();
  if (!user) redirect('/login?next=/checkout/' + params.id);
  if (!user.email_verified) redirect('/verify');

  const product = await one(
    `select p.*, u.name as seller_name from products p join users u on u.id = p.seller_id where p.id = $1`,
    [params.id]
  );
  if (!product) notFound();
  if (product.seller_id === user.id) redirect('/product/' + product.id);

  const rows = await q('select key, value from settings');
  const settings = {};
  for (const r of rows) settings[r.key] = r.value;

  const cover = publicUrl(product.cover_path);

  if (DEMO_MODE) {
    return (
      <div>
        <div className="container page-head">
          <div className="small muted">
            <Link href="/">الرئيسية</Link> / <Link href={'/product/' + product.id}>{product.title}</Link> / <span>الدفع</span>
          </div>
          <h1 className="mt-8">الدفع متوقف في النسخة التجريبية</h1>
          <p>الصفحة دي بتشرح شكل خطوة الدفع بس — مفيش أي تحويل مطلوب ومفيش أرقام دفع.</p>
        </div>
        <div className="container-sm" style={{ paddingBottom: 24 }}>
          <div className="demo-card">
            <h3 style={{ color: '#b3261e' }}>⚠️ مفيش دفع حقيقي</h3>
            <p className="mt-8" style={{ color: '#4a2020' }}>
              أمان دلوقتي نسخة تجريبية: مش بيستلم فلوس، ومش بيحجز مبالغ، ومفيش أي محفظة أو رقم تحويل معروض.
              وخطوة رفع إثبات التحويل مقفولة كمان.
            </p>
            <div className="divider" />
            <div className="row-between wrap">
              <span className="small muted">المنتج: {product.title}</span>
              <b className="price">{money(product.price)} ج.م</b>
            </div>
            <Link href={'/product/' + product.id} className="btn btn-ghost mt-16">رجوع للمنتج</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="container page-head">
        <div className="small muted">
          <Link href="/">الرئيسية</Link> / <Link href={'/product/' + product.id}>{product.title}</Link> / <span>الدفع</span>
        </div>
        <h1 className="mt-8">إتمام الشرا بأمان</h1>
        <p>خطوتين بس: حوّل المبلغ، وارفع إثبات التحويل. الملف بيتفتح لك بعد التأكيد.</p>
      </div>

      <div className="container checkout-grid" style={{ paddingBottom: 20 }}>
        <CheckoutForm product={product} settings={settings} />

        <div style={{ position: 'sticky', top: 88 }}>
          <div className="card">
            <h3 className="card-title">ملخص الطلب</h3>
            <div className="row" style={{ gap: 12 }}>
              <div style={{ width: 64, height: 64, borderRadius: 12, overflow: 'hidden', background: '#eef3fa', flexShrink: 0 }}>
                {cover ? (
                  <img src={cover} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ display: 'grid', placeItems: 'center', height: '100%', fontWeight: 800, color: '#9db1c9' }}>
                    {product.title.charAt(0)}
                  </div>
                )}
              </div>
              <div>
                <b className="small">{product.title}</b>
                <div className="small muted">البائع: {product.seller_name}</div>
              </div>
            </div>
            <div className="divider" />
            <div className="row-between">
              <span className="muted small">قيمة المنتج</span>
              <b className="en">{money(product.price)} ج.م</b>
            </div>
            <div className="row-between mt-8">
              <span className="muted small">رسوم المنصة</span>
              <b className="small" style={{ color: 'var(--teal-600)' }}>مجانًا</b>
            </div>
            <div className="divider" />
            <div className="row-between">
              <b>الإجمالي</b>
              <b className="price" style={{ fontSize: 20 }}>{money(product.price)} ج.م</b>
            </div>
          </div>

          <div className="card mt-16">
            <h3 className="card-title">إيه اللي هيحصل بعد كده؟</h3>
            <div className="steps">
              <div className="step-item"><div className="step-num">١</div><div className="small">الإدارة بتراجع صورة التحويل ورقم العملية.</div></div>
              <div className="step-item"><div className="step-num">٢</div><div className="small">أول ما يتأكد، الملف بيتفتح لك وبيوصلك إشعار.</div></div>
              <div className="step-item"><div className="step-num">٣</div><div className="small">لو فيه مشكلة في الملف، تفتح نزاع والملف يتقفل لحد ما يتفصل.</div></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
