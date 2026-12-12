import Link from 'next/link';
import { notFound } from 'next/navigation';
import { one, q } from '../../../lib/db';
import { currentUser } from '../../../lib/auth';
import { publicUrl } from '../../../lib/storage';
import { egp, dateAr, money } from '../../../lib/format';

export const dynamic = 'force-dynamic';

export default async function ProductPage({ params }) {
  const user = await currentUser();
  let product = null;
  let reviews = [];
  let myOrder = null;
  try {
    product = await one(
      `select p.*, u.name as seller_name, u.created_at as seller_since,
              (select count(*)::int from orders o where o.product_id = p.id and o.status in ('confirmed')) as sales,
              (select coalesce(round(avg(r.rating)::numeric, 1), 0)::float from reviews r where r.product_id = p.id) as rating,
              (select count(*)::int from reviews r where r.product_id = p.id) as reviews
         from products p join users u on u.id = p.seller_id
        where p.id = $1`,
      [params.id]
    );
    if (product) {
      reviews = await q(
        `select r.rating, r.comment, r.created_at, u.name as buyer_name
           from reviews r join users u on u.id = r.buyer_id
          where r.product_id = $1 order by r.created_at desc limit 20`,
        [params.id]
      );
      if (user) {
        myOrder = await one(
          `select id, status from orders where product_id = $1 and buyer_id = $2
            order by case when status = 'confirmed' then 0 else 1 end, created_at desc limit 1`,
          [params.id, user.id]
        );
      }
    }
  } catch (e) {
    product = null;
  }

  if (!product) notFound();

  const cover = publicUrl(product.cover_path);
  const preview = publicUrl(product.preview_path);
  const rating = Number(product.rating || 0);
  const isOwner = user && user.id === product.seller_id;
  const owned = myOrder && myOrder.status === 'confirmed';

  return (
    <div>
      <div className="container page-head">
        <div className="small muted">
          <Link href="/">الرئيسية</Link> / <span>{product.title}</span>
        </div>
      </div>
      <div className="container" style={{ display: 'grid', gridTemplateColumns: '1.15fr .85fr', gap: 22, alignItems: 'start', paddingBottom: 20 }}>
        <div>
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ aspectRatio: '16/9', background: 'linear-gradient(135deg,#e8eef7,#d9e4f2)' }}>
              {cover ? (
                <img src={cover} alt={product.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ display: 'grid', placeItems: 'center', height: '100%', fontSize: 56, color: '#9db1c9', fontWeight: 800 }}>
                  {product.title.charAt(0)}
                </div>
              )}
            </div>
          </div>

          <div className="card mt-16">
            <h2 className="card-title">وصف المنتج</h2>
            <div style={{ whiteSpace: 'pre-wrap', fontSize: 15, color: '#26374d', lineHeight: 1.9 }}>{product.description}</div>
            {preview && (
              <div className="mt-16">
                <a href={preview} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
                  👁️ شوف المعاينة قبل الشرا
                </a>
              </div>
            )}
            <div className="divider" />
            <div className="row wrap small muted">
              <span>📦 نوع الملف: <b className="en">{product.file_name.split('.').pop().toUpperCase()}</b></span>
              <span>📅 معروض من {dateAr(product.created_at)}</span>
              <span>🔒 التسليم: ملف مقفول يفتح بعد تأكيد الدفع</span>
            </div>
          </div>

          <div className="card mt-16">
            <h2 className="card-title">تقييمات المشترين {reviews.length > 0 && <span className="muted small">({reviews.length})</span>}</h2>
            {reviews.length === 0 ? (
              <p className="muted small">لسه مفيش تقييمات على المنتج ده.</p>
            ) : (
              <div className="stack">
                {reviews.map((r, i) => (
                  <div key={i} style={{ borderBottom: '1px solid #eef2f8', paddingBottom: 10 }}>
                    <div className="row-between">
                      <b className="small">{r.buyer_name}</b>
                      <span className="stars">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                    </div>
                    {r.comment && <p className="small mt-8" style={{ color: '#33445c' }}>{r.comment}</p>}
                    <span className="small muted">{dateAr(r.created_at)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={{ position: 'sticky', top: 88 }}>
          <div className="card">
            <h1 style={{ fontSize: 22, lineHeight: 1.5 }}>{product.title}</h1>
            <div className="row mt-12" style={{ gap: 10 }}>
              {rating > 0 ? (
                <span className="rating">★ {rating.toFixed(1)} <span className="muted small">({product.reviews} تقييم)</span></span>
              ) : (
                <span className="tag">جديد</span>
              )}
              <span className="small muted">• {product.sales} عملية بيع</span>
            </div>

            <div className="mt-16" style={{ background: '#f7fafd', border: '1px solid var(--line)', borderRadius: 14, padding: 16 }}>
              <span className="small muted">السعر</span>
              <div className="price" style={{ fontSize: 30 }}>{money(product.price)} <small>ج.م</small></div>
            </div>

            <div className="mt-16">
              {isOwner ? (
                <div className="ok-box">ده منتجك إنت — تقدر تتابع طلباته من حسابك.</div>
              ) : owned ? (
                <Link href={'/orders/' + myOrder.id} className="btn btn-navy btn-block btn-lg">اشتريته بالفعل — افتح الطلب</Link>
              ) : (
                <Link
                  href={user ? '/checkout/' + product.id : '/login?next=/checkout/' + product.id}
                  className="btn btn-primary btn-block btn-lg"
                >
                  👀 شوف صفحة الشرا (تجريبي)
                </Link>
              )}
            </div>

            <div className="stack mt-16 small muted">
              <div>🧪 دي نسخة تجريبية — مفيش دفع حقيقي ومفيش استلام فلوس.</div>
              <div>✅ في النسخة الحقيقية: الملف مقفول ويتفتح بعد تأكيد التحويل.</div>
              <div>✅ وفيها كمان نزاع بيقفل الملف لحد ما الإدارة تفصل.</div>
            </div>

            <div className="divider" />
            <div className="row" style={{ gap: 10 }}>
              <div className="avatar" style={{ width: 40, height: 40 }}>{product.seller_name.charAt(0)}</div>
              <div>
                <b className="small">{product.seller_name}</b>
                <div className="small muted">بائع على أمان من {dateAr(product.seller_since)}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
