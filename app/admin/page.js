import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { q, one } from '../../lib/db';
import { currentUser } from '../../lib/auth';
import { egp, dateTimeAr, STATUS, METHOD } from '../../lib/format';
import { OrderActionButtons, SettingsForm } from '../../components/AdminActions';
import AdminUserActions from '../../components/AdminUserActions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'لوحة الإدارة | أمان' };

const TABS = [
  ['pending', 'طلبات معلقة'],
  ['orders', 'كل الطلبات'],
  ['disputes', 'نزاعات'],
  ['payouts', 'تحويلات البائعين'],
  ['products', 'المنتجات'],
  ['users', 'المستخدمين'],
  ['pending_users', 'طلبات تفعيل'],
  ['settings', 'الإعدادات']
];

export default async function AdminPage({ searchParams }) {
  const user = await currentUser();
  if (!user) redirect('/login?next=/admin');
  if (!user.is_admin) notFound();

  const tab = TABS.some((t) => t[0] === searchParams?.tab) ? searchParams.tab : 'pending';

  const stats = await one(
    `select
       (select count(*)::int from orders where status = 'pending') as pending,
       (select count(*)::int from orders where status = 'confirmed') as confirmed,
       (select count(*)::int from orders where status = 'disputed') as disputes,
       (select count(*)::int from users) as users,
       (select coalesce(sum(amount), 0)::float from orders where status = 'confirmed') as volume`
  );

  let rows = [];
  if (tab === 'pending') {
    rows = await q(
      `select o.*, p.title, b.name as buyer_name, b.email as buyer_email, s.name as seller_name
         from orders o join products p on p.id = o.product_id
         join users b on b.id = o.buyer_id join users s on s.id = o.seller_id
        where o.status = 'pending' order by o.created_at asc`
    );
  } else if (tab === 'orders') {
    rows = await q(
      `select o.*, p.title, b.name as buyer_name, b.email as buyer_email, s.name as seller_name
         from orders o join products p on p.id = o.product_id
         join users b on b.id = o.buyer_id join users s on s.id = o.seller_id
        order by o.created_at desc limit 200`
    );
  } else if (tab === 'disputes') {
    rows = await q(
      `select o.*, p.title, b.name as buyer_name, b.email as buyer_email, s.name as seller_name
         from orders o join products p on p.id = o.product_id
         join users b on b.id = o.buyer_id join users s on s.id = o.seller_id
        where o.status = 'disputed' order by o.dispute_at desc`
    );
  } else if (tab === 'payouts') {
    rows = await q(
      `select o.*, p.title, b.name as buyer_name, b.email as buyer_email, s.name as seller_name
         from orders o join products p on p.id = o.product_id
         join users b on b.id = o.buyer_id join users s on s.id = o.seller_id
        where o.status = 'confirmed' and o.payout_status = 'unpaid'
        order by o.confirmed_at asc`
    );
  } else if (tab === 'products') {
    rows = await q(
      `select p.*, u.name as seller_name,
              (select count(*)::int from orders o where o.product_id = p.id) as orders_count
         from products p join users u on u.id = p.seller_id
        order by p.created_at desc limit 200`
    );
  } else if (tab === 'users') {
    rows = await q(
      `select u.*,
              (select count(*)::int from products p where p.seller_id = u.id) as products_count,
              (select count(*)::int from orders o where o.buyer_id = u.id) as buys_count
         from users u order by u.created_at desc limit 200`
    );
  } else if (tab === 'pending_users') {
    rows = await q(
      `select u.*, (select count(*)::int from products p where p.seller_id = u.id) as products_count
         from users u where u.email_verified = false order by u.created_at asc`
    );
  } else if (tab === 'settings') {
    const srows = await q('select key, value from settings');
    rows = {};
    for (const r of srows) rows[r.key] = r.value;
  }

  return (
    <div>
      <div className="admin-head">
        <div className="container">
          <div className="row-between wrap">
            <div>
              <h1>لوحة إدارة أمان</h1>
              <p>مراجعة التحويلات، تأكيد الطلبات، النزاعات، وتحويلات البائعين.</p>
            </div>
            <Link href="/" className="btn btn-ghost btn-sm">الموقع</Link>
          </div>
          <div className="stats">
            <div className="stat"><b>{stats?.pending || 0}</b><span>طلبات معلقة</span></div>
            <div className="stat"><b>{stats?.confirmed || 0}</b><span>طلبات مؤكدة</span></div>
            <div className="stat"><b>{stats?.disputes || 0}</b><span>نزاعات مفتوحة</span></div>
            <div className="stat"><b className="en">{egp(stats?.volume || 0)}</b><span>حجم المبيعات المؤكدة</span></div>
          </div>
        </div>
      </div>

      <div className="container mt-16">
        <div className="tabs">
          {TABS.map(([key, label]) => (
            <Link key={key} href={'/admin?tab=' + key} className={tab === key ? 'active' : ''}>{label}</Link>
          ))}
        </div>
      </div>

      <div className="container" style={{ paddingTop: 18, paddingBottom: 20 }}>
        {tab === 'settings' ? (
          <div className="card" style={{ maxWidth: 520 }}>
            <h3 className="card-title">بيانات الدفع اللي تظهر للمشتري</h3>
            <SettingsForm settings={rows} />
          </div>
        ) : tab === 'pending_users' ? (
          rows.length === 0 ? (
            <div className="card empty"><div className="big">✓</div><b>مفيش حسابات مستنية تفعيل</b></div>
          ) : (
            <div className="panel">
              <div className="panel-head"><b>حسابات مستنية التفعيل</b><span className="small muted">{rows.length}</span></div>
              <div className="panel-body" style={{ padding: 0, overflowX: 'auto' }}>
                <table className="table">
                  <thead><tr><th>الاسم</th><th>الإيميل</th><th>الموبايل</th><th>التسجيل</th><th>إجراءات</th></tr></thead>
                  <tbody>
                    {rows.map((u) => (
                      <tr key={u.id}>
                        <td><b className="small">{u.name}</b></td>
                        <td className="small en">{u.email}</td>
                        <td className="small en">{u.phone || '—'}</td>
                        <td className="small muted">{dateTimeAr(u.created_at)}</td>
                        <td><AdminUserActions userId={u.id} verified={u.email_verified} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )
        ) : tab === 'products' ? (
          <div className="panel">
            <div className="panel-head"><b>كل المنتجات</b><span className="small muted">{rows.length}</span></div>
            <div className="panel-body" style={{ padding: 0, overflowX: 'auto' }}>
              <table className="table">
                <thead><tr><th>المنتج</th><th>البائع</th><th>السعر</th><th>طلبات</th><th>الحالة</th><th></th></tr></thead>
                <tbody>
                  {rows.map((p) => (
                    <tr key={p.id}>
                      <td><Link href={'/product/' + p.id}><b>{p.title}</b></Link></td>
                      <td className="small">{p.seller_name}</td>
                      <td className="en small">{egp(p.price)}</td>
                      <td className="small">{p.orders_count}</td>
                      <td><span className="pill st-confirmed">{p.status === 'active' ? 'معروض' : 'مخفي'}</span></td>
                      <td><Link href={'/product/' + p.id} className="small" style={{ color: 'var(--teal-600)' }}>فتح</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : tab === 'users' ? (
          <div className="panel">
            <div className="panel-head"><b>المستخدمين</b><span className="small muted">{rows.length}</span></div>
            <div className="panel-body" style={{ padding: 0, overflowX: 'auto' }}>
              <table className="table">
                <thead><tr><th>الاسم</th><th>الإيميل</th><th>الموبايل</th><th>منتجات</th><th>مشتريات</th><th>الدور</th><th>الحالة</th><th>إجراءات</th><th>التسجيل</th></tr></thead>
                <tbody>
                  {rows.map((u) => (
                    <tr key={u.id}>
                      <td><b className="small">{u.name}</b></td>
                      <td className="small en">{u.email}</td>
                      <td className="small en">{u.phone || '—'}</td>
                      <td className="small">{u.products_count}</td>
                      <td className="small">{u.buys_count}</td>
                      <td>{u.is_admin ? <span className="pill st-confirmed">أدمن</span> : <span className="pill st-refunded">مستخدم</span>}</td>
                      <td>{u.email_verified ? <span className="pill st-confirmed">مفعّل</span> : <span className="pill st-pending">مستني تفعيل</span>}</td>
                      <td><AdminUserActions userId={u.id} verified={u.email_verified} /></td>
                      <td className="small muted">{dateTimeAr(u.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : rows.length === 0 ? (
          <div className="card empty">
            <div className="big">✓</div>
            <b>مفيش حاجة هنا دلوقتي</b>
          </div>
        ) : (
          <div className="stack">
            {rows.map((o) => (
              <div key={o.id} className="card">
                <div className="row-between wrap" style={{ alignItems: 'flex-start' }}>
                  <div className="row" style={{ gap: 14, alignItems: 'flex-start' }}>
                    <a href={'/api/receipt/' + o.id} target="_blank" rel="noreferrer">
                      <img src={'/api/receipt/' + o.id} alt="إثبات التحويل" className="receipt-thumb" />
                    </a>
                    <div>
                      <Link href={'/orders/' + o.id}><b>{o.title}</b></Link>
                      <div className="small muted">
                        <span className="en">{o.code}</span> • {dateTimeAr(o.created_at)}
                      </div>
                      <div className="small mt-8">
                        المشتري: <b>{o.buyer_name}</b> <span className="muted en">({o.buyer_email})</span>
                      </div>
                      <div className="small">البائع: <b>{o.seller_name}</b></div>
                      <div className="row wrap mt-8" style={{ gap: 8 }}>
                        <span className="pill st-pending">المبلغ: <span className="en">{egp(o.amount)}</span></span>
                        <span className="pill st-refunded">{METHOD[o.method]}</span>
                        <span className="pill st-refunded">رقم العملية: <span className="en">{o.transfer_ref}</span></span>
                        <span className={'pill ' + (STATUS[o.status]?.cls || 'st-pending')}>{STATUS[o.status]?.label}</span>
                        {o.status === 'confirmed' && (
                          <span className={'pill ' + (o.payout_status === 'paid' ? 'st-paid' : 'st-unpaid')}>
                            {o.payout_status === 'paid' ? 'اتحوّل للبائع' : 'لسه عند أمان'}
                          </span>
                        )}
                      </div>
                      {o.status === 'disputed' && (
                        <div className="error-box mt-8 small">سبب النزاع: {o.dispute_reason}</div>
                      )}
                    </div>
                  </div>
                  <OrderActionButtons orderId={o.id} status={o.status} payout={o.payout_status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
