import { redirect } from 'next/navigation';
import { currentUser } from '../../lib/auth';
import VerifyForm from '../../components/VerifyForm';
import { mailConfigured } from '../../lib/mail';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'تأكيد الإيميل | أمان' };

export default async function VerifyPage({ searchParams }) {
  const user = await currentUser();
  if (!user) redirect('/login?next=/verify');
  if (user.email_verified) redirect('/dashboard');

  return (
    <div className="auth-wrap">
      <div className="auth-side">
        <img src="/brand/primary.svg" alt="أمان" style={{ height: 140, width: 'auto' }} />
        <h2>خطوة واحدة بس</h2>
        <p>بنأكد إن الإيميل بتاعك حقيقي عشان نحمي الحساب والطلبات. بعدها تقدر تشتري وتبيع على طول.</p>
      </div>
      <div className="auth-main">
        <div className="auth-card">
          {mailConfigured() ? (
            <>
              <h1>أكد إيميلك</h1>
              <p className="sub">بعتنالك كود على إيميلك. اكتبه هنا عشان نفعّل الحساب.</p>
              <VerifyForm email={user.email} mailSent={searchParams?.sent === '1'} />
            </>
          ) : (
            <>
              <h1>حسابك مستني موافقة</h1>
              <p className="sub">
                حسابك اتعمل بنجاح ({user.email})، ومحتاج موافقة الإدارة قبل ما تقدر تشتري أو تبيع. عادةً بتاخد وقت قصير.
              </p>
              <div className="ok-box">
                الإدارة بتشوف الحساب في «طلبات تفعيل» وبتفعّله بضغطة. أول ما يتفعّل هتقدر تدخل وتشتري وتبيع على طول.
              </div>
              <a href="/verify" className="btn btn-primary btn-block btn-lg mt-16">حدّث الحالة</a>
              <a href="/dashboard" className="btn btn-ghost btn-block mt-8">حسابي</a>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
