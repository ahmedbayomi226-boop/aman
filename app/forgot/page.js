import Link from 'next/link';
import { ForgotForm } from '../../components/PasswordForms';

export const metadata = { title: 'نسيت كلمة السر | أمان' };

export default function ForgotPage() {
  return (
    <div className="auth-wrap">
      <div className="auth-side">
        <img src="/brand/primary.svg" alt="أمان" style={{ height: 140, width: 'auto' }} />
        <h2>رجّع حسابك</h2>
        <p>اكتب إيميلك وهنبعتلك لينك تحدّد منه كلمة سر جديدة. اللينك صالح ساعة واحدة.</p>
      </div>
      <div className="auth-main">
        <div className="auth-card">
          <h1>نسيت كلمة السر</h1>
          <p className="sub">اكتب الإيميل اللي سجلت بيه.</p>
          <div className="ok-box small" style={{ marginBottom: 14 }}>
            لو الإيميل مش واصل، كلّم الإدارة وهيتبعتلك لينك إعادة تعيين مباشرة.
          </div>
          <ForgotForm />
          <p className="small muted mt-16">
            <Link href="/login" style={{ color: 'var(--teal-600)', fontWeight: 700 }}>رجوع للدخول</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
