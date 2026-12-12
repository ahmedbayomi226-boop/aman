import Link from 'next/link';
import { ResetForm } from '../../components/PasswordForms';

export const metadata = { title: 'كلمة سر جديدة | أمان' };

export default function ResetPage({ searchParams }) {
  const token = String(searchParams?.token || '');
  return (
    <div className="auth-wrap">
      <div className="auth-side">
        <img src="/brand/primary.svg" alt="أمان" style={{ height: 140, width: 'auto' }} />
        <h2>كلمة سر جديدة</h2>
        <p>اختار كلمة سر قوية، ٦ حروف أو أرقام على الأقل.</p>
      </div>
      <div className="auth-main">
        <div className="auth-card">
          <h1>حدّد كلمة السر</h1>
          {token ? (
            <ResetForm token={token} />
          ) : (
            <div className="error-box">
              اللينك ناقص أو غير صحيح.{' '}
              <Link href="/forgot" style={{ fontWeight: 700 }}>اطلب لينك جديد</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
