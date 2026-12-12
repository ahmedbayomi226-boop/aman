import Link from 'next/link';
import { redirect } from 'next/navigation';
import { q, one } from '../../lib/db';
import { currentUser } from '../../lib/auth';
import { publicUrl } from '../../lib/storage';
import { egp, dateTimeAr, STATUS } from '../../lib/format';
import ProfileForm from '../../components/ProfileForm';
import ProductRowActions from '../../components/ProductRowActions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'حسابي | أمان' };

const TABS = [
  ['purchases', 'مشترياتي'],
  ['sales', 'مبيعاتي'],
  ['products', 'منتجاتي'],
  ['notifications', 'الإشعارات'],
  ['profile', 'البروفايل']
];

export default async function DashboardPage({ searchParams }) {
  const user = await currentUser();
  if (!user) redirect('/login?next=/dashboard');

  const tab = TABS.some((t) => t[0] === searchParams?.tab) ? searchParams.tab : 'purchases';

  let purchases = [], sales = [], products = [], notifications = [];

  if (tab === 'purchases') {
    purchases = await q(
      `select o.*, p.title, p.cover_path, s.name as seller_name
         from orders o join products p on p.id = o.product_id join users s on s.id = o.seller_id
        where o.buyer_id = $1 order by o.created_at desc`,
      [user.id]
    );
  }
  if (tab === 'sales') {
    sales = await q(
      `select o.*, p.title, p.cover_path, b.name as buyer_name
         from orders o join products p on p.id = o.product_id join users b on b.id = o.buyer_id
        where o.seller_id = $1 order by o.created_at desc`,
      [user.id]
    );
  }
  if (tab === 'products') {
    products = await q(
      `select p.*,
              (select count(*)::int from orders o where o.product_id = p.id) as orders_count,
              (select count(*)::int from orders o where o.product_id = p.id and o.status = 'confirmed') as sold_count
         from products p where p.seller_id = $1 order by p.created_at desc`,
      [user.id]
    );
  }
  if (tab === 'notifications') {
    notifications = await q('select * from notifications where user_id = $1 order by created_at desc limit 50', [user.id]);
    await q('update notifications set read = true where user_id = $1 and read = false', [user.id]);
  }

  const totals = await one(
    `select
      (select count(*)::int from orders where seller_id = $1) as sales_count,
      (select count(*)::int from orders where buyer_id = $1) as buys_count,
      (select count(*)::int from products where seller_id = $1) as products_count`,
    [user.id]
  );

  return (
    <div>
      <div className="container page-head">
        <div className="row-between wrap">
          <div className="row" style={{ gap: 14 }}>
            <div className="avatar" style={{ width: 56, height: 56, fontSize: 22 }}>{user.name.charAt(0)}</div>
            <div>
              <h1 style={{ fontSize: 24 }}>أهلًا، {user.name}</h1>
              <p className="small">{user.email} {user.is_admin && <span className="tag" style={{ marginInlineStart: 8 }}>أدمن</span>}</p>
            </div>
          </div>
          <Link href="/sell" className="btn btn-primary">+ منتج جديد</Link>
        </div>
        <div className="row mt-16" style={{ gap: 10 }}>
          <span className="tag">{totals?.products_count || 0} منتج</span>
          <span className="tag">{totals?.sales_count || 0} طلب عليّا</span>
          <span className="tag">{totals?.buys_count || 0} عملية شرا</span>
        </div>
      </div>

      <div className="container">
        <div className="tabs">
          {TABS.map(([key, label]) => (
            <Link key={key} href={'/dashboard?tab=' + key} className={tab === key ? 'active' : ''}>{label}</Link>
          ))}
        </div>
      </div>

      <div className="container" style={{ paddingTop: 18, paddingBottom: 20 }}>
        {tab === 'purchases' && (
          purchases.length === 0 ? (
            <div className="card empty">
              <div className="big">🧾</div>
              <b>لسه مشتريتش حاجة</b>
              <p className="small mt-8">تصفح المنتجات واشتري بأمان.</p>
              <Link href="/" className="btn btn-primary mt-16">تصفح السوق</Link>
            </div>
          ) : (
            <div className="stack">
              {purchases.map((o) => (
                <Link key={o.id} href={'/orders/' + o.id} className="card" style={{ display: 'block' }}>
                  <div className="row-between wrap">
                    <div className="row" style={{ gap: 12 }}>
                      <div style={{ width: 52, height: 52, borderRadius: 12, overflow: 'hidden', background: '#eef3fa', flexShrink: 0 }}>
                        {publicUrl(o.cover_path) ? <img src={publicUrl(o.cover_path)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
                      </div>
                      <div>
                        <b className="small">{o.title}</b>
                        <div className="small muted">{o.code} • {o.seller_name} • {dateTimeAr(o.created_at)}</div>
                      </div>
                    </div>
                    <div className="row" style={{ gap: 10 }}>
                      <b className="en">{egp(o.amount)}</b>
                      <span className={'pill ' + (STATUS[o.status]?.cls || 'st-pending')}>{STATUS[o.status]?.label}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )
        )}

        {tab === 'sales' && (
          sales.length === 0 ? (
            <div className="card empty">
              <div className="big">📦</div>
              <b>لسه مفيش طلبات على منتجاتك</b>
              <p className="small mt-8">اعرض منتجك وابدأ تستقبل طلبات.</p>
              <Link href="/sell" className="btn btn-primary mt-16">اعرض منتج</Link>
            </div>
          ) : (
            <div className="stack">
              {sales.map((o) => (
                <Link key={o.id} href={'/orders/' + o.id} className="card" style={{ display: 'block' }}>
                  <div className="row-between wrap">
                    <div>
                      <b className="small">{o.title}</b>
                      <div className="small muted">{o.code} • {o.buyer_name} • {dateTimeAr(o.created_at)}</div>
                    </div>
                    <div className="row wrap" style={{ gap: 8 }}>
                      <b className="en">{egp(o.amount)}</b>
                      <span className={'pill ' + (STATUS[o.status]?.cls || 'st-pending')}>{STATUS[o.status]?.label}</span>
                      {o.status === 'confirmed' && (
                        <span className={'pill ' + (o.payout_status === 'paid' ? 'st-paid' : 'st-unpaid')}>
                          {o.payout_status === 'paid' ? 'المبلغ اتحوّل لك' : 'المبلغ لسه عند أمان'}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )
        )}

        {tab === 'products' && (
          products.length === 0 ? (
            <div className="card empty">
              <div className="big">🛍️</div>
              <b>معندكش منتجات</b>
              <Link href="/sell" className="btn btn-primary mt-16">اعرض منتج</Link>
            </div>
          ) : (
            <div className="stack">
              {products.map((p) => (
                <div key={p.id} className="card">
                  <div className="row-between wrap">
                    <div className="row" style={{ gap: 12 }}>
                      <div style={{ width: 56, height: 56, borderRadius: 12, overflow: 'hidden', background: '#eef3fa', flexShrink: 0 }}>
                        {publicUrl(p.cover_path) ? <img src={publicUrl(p.cover_path)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
                      </div>
                      <div>
                        <Link href={'/product/' + p.id}><b className="small">{p.title}</b></Link>
                        <div className="small muted">{p.orders_count} طلب • {p.sold_count} عملية مكتملة</div>
                      </div>
                    </div>
                    <div className="row" style={{ gap: 10 }}>
                      <b className="en">{egp(p.price)}</b>
                      <span className={'pill ' + (p.status === 'active' ? 'st-confirmed' : 'st-refunded')}>{p.status === 'active' ? 'معروض' : 'مخفي'}</span>
                      <ProductRowActions id={p.id} status={p.status} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {tab === 'notifications' && (
          <div className="card">
            {notifications.length === 0 ? (
              <div className="empty"><div className="big">🔔</div><b>مفيش إشعارات</b></div>
            ) : (
              notifications.map((n) => (
                <div key={n.id} className={'notif' + (n.read ? ' read' : '')}>
                  <div className="dot" />
                  <div>
                    <b className="small">{n.title}</b>
                    {n.body && <div className="small muted">{n.body}</div>}
                    <div className="small muted">{dateTimeAr(n.created_at)}</div>
                    {n.link && <Link href={n.link} className="small" style={{ color: 'var(--teal-600)', fontWeight: 700 }}>افتح</Link>}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'profile' && (
          <div className="card" style={{ maxWidth: 520 }}>
            <h3 className="card-title">بياناتي</h3>
            <ProfileForm user={user} />
          </div>
        )}
      </div>
    </div>
  );
}
