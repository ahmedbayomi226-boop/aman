import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { one } from '../../../lib/db';
import { currentUser } from '../../../lib/auth';
import { publicUrl } from '../../../lib/storage';
import { egp, dateTimeAr, STATUS, METHOD } from '../../../lib/format';
import { DisputeForm, ReviewForm } from '../../../components/OrderActions';

export const dynamic = 'force-dynamic';

export default async function OrderPage({ params, searchParams }) {
  const user = await currentUser();
  if (!user) redirect('/login?next=/orders/' + params.id);

  const order = await one(
    `select o.*, p.title, p.cover_path, p.file_name,
            b.name as buyer_name, b.email as buyer_email,
            s.name as seller_name, s.email as seller_email,
            (select id from reviews r where r.order_id = o.id) as review_id
       from orders o
       join products p on p.id = o.product_id
       join users b on b.id = o.buyer_id
       join users s on s.id = o.seller_id
      where o.id = $1`,
    [params.id]
  );
  if (!order) notFound();

  const isBuyer = order.buyer_id === user.id;
  const isSeller = order.seller_id === user.id;
  const isAdmin = user.is_admin;
  if (!isBuyer && !isSeller && !isAdmin) notFound();

  const st = STATUS[order.status] || STATUS.pending;
  const cover = publicUrl(order.cover_path);
  const unlocked = order.status === 'confirmed';
  const steps = [
    { key: 'sent', label: 'الطلب اتبعت — في انتظار مراجعة التحويل', done: true },
    { key: 'review', label: 'الإدارة بتراجع إثبات التحويل', done: order.status !== 'pending', active: order.status === 'pending' },
    { key: 'unlock', label: 'الملف اتفتح', done: unlocked || order.status === 'disputed', active: unlocked },
    { key: 'payout', label: 'تحويل المبلغ للبائع', done: order.payout_status === 'paid', active: unlocked && order.payout_status !== 'paid' }
  ];

  return (
    <div>
      <div className="container page-head">
        <div className="small muted">
          <Link href="/dashboard">حسابي</Link> / <span>الطلب {order.code}</span>
        </div>
        <div className="row-between mt-8 wrap">
          <div>
            <h1>الطلب <span className="en">{order.code}</span></h1>
            <p>{isBuyer ? 'متابعة طلبك' : isSeller ? 'طلب على منتجك' : 'عرض إداري'} — {dateTimeAr(order.created_at)}</p>
          </div>
          <span className={'pill ' + st.cls}>{st.label}</span>
        </div>
      </div>

      {searchParams?.new && (
        <div className="container">
          <div className="ok-box">
            ✓ طلبك وصلنا. الإدارة هتراجع التحويل وتأكده، وأول ما يتأكد الملف بيتفتح لك وبيوصلك إشعار هنا.
          </div>
        </div>
      )}

      <div className="container checkout-grid" style={{ paddingBottom: 20, marginTop: 16 }}>
        <div>
          <div className="card">
            <h3 className="card-title">حالة الطلب</h3>
            <div className="timeline">
              {steps.map((s) => (
                <div key={s.key} className={'tl-item ' + (s.done ? 'done' : s.active ? 'active' : '')}>
                  <div className="tl-dot">{s.done ? '✓' : s.active ? '•' : ''}</div>
                  <div className="tl-body">
                    <b>{s.label}</b>
                    {s.key === 'payout' && order.payout_status === 'paid' && <span>اتحوّل في {dateTimeAr(order.paid_at)}</span>}
                  </div>
                </div>
              ))}
            </div>

            {order.status === 'disputed' && (
              <div className="error-box mt-16">
                نزاع مفتوح: {order.dispute_reason}
                <div className="small mt-8">الملف مقفول لحد ما الإدارة تفصل في النزاع.</div>
              </div>
            )}
            {order.status === 'refunded' && (
              <div className="error-box mt-16">النزاع اتحل بإن المبلغ يترجع للمشتري — الملف اتقفل.</div>
            )}
            {order.status === 'rejected' && (
              <div className="error-box mt-16">الطلب اترفض: {order.admin_note || 'التحويل مش مطابق.'}</div>
            )}
          </div>

          {isBuyer && unlocked && (
            <div className="card mt-16">
              <h3 className="card-title">ملف المنتج</h3>
              <p className="small muted">الملف متاح لك الآن. اللينك بيتولد مؤقت وبيتحمّل على جهازك.</p>
              <a href={'/api/download/' + order.id} className="btn btn-primary btn-lg mt-16">
                ⬇️ تحميل الملف ({order.file_name.split('.').pop().toUpperCase()})
              </a>
              <div className="divider" />
              <div className="row-between wrap">
                <span className="small muted">فيه مشكلة في الملف؟</span>
                <DisputeForm orderId={order.id} />
              </div>
            </div>
          )}

          {isBuyer && unlocked && !order.review_id && (
            <div className="card mt-16">
              <h3 className="card-title">قيّم تجربتك</h3>
              <ReviewForm orderId={order.id} />
            </div>
          )}

          {isBuyer && unlocked && order.review_id && (
            <div className="card mt-16 ok-box">✓ شكرًا — تقييمك اتسجل على المنتج.</div>
          )}

          {isBuyer && order.status === 'pending' && (
            <div className="card mt-16">
              <h3 className="card-title">إثبات التحويل</h3>
              <p className="small muted">الرقم اللي بعته: <b className="en">{order.transfer_ref}</b> — طريقة الدفع: {METHOD[order.method]}</p>
              <a href={'/api/receipt/' + order.id} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm mt-12">
                عرض صورة التحويل
              </a>
            </div>
          )}
        </div>

        <div>
          <div className="card">
            <h3 className="card-title">تفاصيل الطلب</h3>
            <div className="row" style={{ gap: 12 }}>
              <div style={{ width: 60, height: 60, borderRadius: 12, overflow: 'hidden', background: '#eef3fa', flexShrink: 0 }}>
                {cover ? <img src={cover} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
              </div>
              <div>
                <Link href={'/product/' + order.product_id}><b className="small">{order.title}</b></Link>
                <div className="small muted">البائع: {order.seller_name}</div>
              </div>
            </div>
            <div className="divider" />
            <div className="row-between"><span className="muted small">المبلغ</span><b className="en">{egp(order.amount)}</b></div>
            <div className="row-between mt-8"><span className="muted small">طريقة الدفع</span><b className="small">{METHOD[order.method]}</b></div>
            <div className="row-between mt-8"><span className="muted small">رقم العملية</span><b className="small en">{order.transfer_ref}</b></div>
            <div className="row-between mt-8"><span className="muted small">المشتري</span><b className="small">{isAdmin || isSeller ? order.buyer_name : 'إنت'}</b></div>
            <div className="divider" />
            <div className="row-between">
              <span className="muted small">حالة تحويل البائع</span>
              <span className={'pill ' + (order.payout_status === 'paid' ? 'st-paid' : 'st-unpaid')}>
                {order.payout_status === 'paid' ? 'تم التحويل للبائع' : 'لسه متحوّلش'}
              </span>
            </div>
          </div>

          {isAdmin && (
            <div className="card mt-16">
              <h3 className="card-title">أدوات الإدارة</h3>
              <Link href={'/admin?tab=orders'} className="btn btn-navy btn-sm">افتح لوحة الإدارة</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
