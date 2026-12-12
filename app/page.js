import Link from 'next/link';
import { q } from '../lib/db';
import ProductCard from '../components/ProductCard';
import { currentUser } from '../lib/auth';

export const dynamic = 'force-dynamic';

export default async function Home({ searchParams }) {
  const term = String(searchParams?.q || '').trim();
  const user = await currentUser();

  let products = [];
  let dbError = false;
  try {
    products = await q(
      `select p.id, p.title, p.price, p.cover_path, p.created_at,
              u.name as seller_name,
              coalesce(round(avg(r.rating)::numeric, 1), 0)::float as rating,
              count(r.id)::int as reviews
         from products p
         join users u on u.id = p.seller_id
         left join reviews r on r.product_id = p.id
        where p.status = 'active'
          and ($1 = '' or p.title ilike '%' || $1 || '%' or p.description ilike '%' || $1 || '%')
        group by p.id, u.name
        order by p.created_at desc
        limit 60`,
      [term]
    );
  } catch (e) {
    dbError = true;
  }

  return (
    <div>
      <section className="hero">
        <div className="container hero-inner">
          <div>
            <span className="tag" style={{ background: 'rgba(53,211,217,.15)', color: '#7ef0f4' }}>
              وسيط ضمان للمنتجات الرقمية
            </span>
            <h1 className="mt-12">
              اشتري وبيع <span>بأمان</span>
              <br />
              والملف يتفتح بعد التأكيد
            </h1>
            <p className="lead">
              فكرة أمان إن المبلغ يتحجز عند وسيط لحد ما المشتري يستلم الملف. النسخة الحالية تجريبية — بتعرض الفكرة
              والشكل بس، ومش بتستلم أي فلوس ومفيش فيها تحويل حقيقي.
            </p>
            <form action="/" method="get" className="hero-search">
              <input name="q" defaultValue={term} placeholder="دوّر على منتج رقمي… (قالب، كتاب، تصميم، كورس)" />
              <button className="btn btn-primary" type="submit">بحث</button>
            </form>
            <div className="hero-badges">
              <span className="hero-badge">🔒 الفكرة: الملف يتفتح بعد التأكيد</span>
              <span className="hero-badge">🧪 نسخة تجريبية — الدفع الحقيقي متوقف</span>
              <span className="hero-badge">👀 عرض للفكرة مش لاستلام فلوس</span>
            </div>
          </div>
          <div className="hero-card">
            <h3>الصفقة بتمشي إزاي؟ (فكرة النسخة الكاملة)</h3>
            <div className="hero-step">
              <div className="num">١</div>
              <div><b>المشتري بيدفع</b> (في النسخة الحقيقية) ويحجز المبلغ عند الوسيط.</div>
            </div>
            <div className="hero-step">
              <div className="num">٢</div>
              <div><b>أمان بيتحقق</b> الإدارة بتأكد التحويل، والملف بيتفتح للمشتري فورًا.</div>
            </div>
            <div className="hero-step">
              <div className="num">٣</div>
              <div><b>البائع بيستلم</b> في النسخة الحقيقية بيتحوّل المبلغ للبائع ونقفل الطلب.</div>
            </div>
            <div className="hero-step">
              <div className="num">٤</div>
              <div><b>مشكلة؟</b> المشتري بيفتح نزاع والملف بيتقفل لحد ما الإدارة تفصل.</div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>{term ? 'نتيجة البحث: ' + term : 'أحدث المنتجات'}</h2>
              <p>{term ? products.length + ' منتج' : 'منتجات رقمية معروضة بأمان'}</p>
            </div>
            <Link href="/sell" className="btn btn-ghost btn-sm">+ اعرض منتجك</Link>
          </div>

          {dbError ? (
            <div className="card empty">قاعدة البيانات مش متصلة دلوقتي.</div>
          ) : products.length === 0 ? (
            <div className="card empty">
              <div className="big">🛍️</div>
              <b>لسه مفيش منتجات هنا</b>
              <p className="small mt-8">كن أول واحد يعرض منتجه الرقمي على أمان.</p>
              <Link href="/sell" className="btn btn-primary mt-16">ابدأ البيع</Link>
            </div>
          ) : (
            <div className="grid-products">
              {products.map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="card" style={{ display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'center', gap: 20 }}>
            <div>
              <h2 style={{ fontSize: 22 }}>عندك ملف رقمي تبيعه؟</h2>
              <p className="muted small mt-8">
                ارفع ملفك مرة واحدة، وأمان يخزنه خاص ومحدش يوصله غير المشتري بعد تأكيد الدفع. إنت بتستلم بعد إتمام الصفقة.
              </p>
            </div>
            <Link href={user ? '/sell' : '/register'} className="btn btn-navy btn-lg">
              ابدأ البيع مجانًا
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
