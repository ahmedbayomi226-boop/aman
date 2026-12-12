import Link from 'next/link';
import { Suspense } from 'react';
import { RegisterForm } from '../../components/AuthForms';

export const metadata = { title: 'حساب جديد | أمان' };

export default function RegisterPage() {
  return (
    <div className="auth-wrap">
      <div className="auth-side">
        <img src="/brand/primary.svg" alt="أمان" style={{ height: 150, width: 'auto' }} />
        <h2>حساب واحد… بيع وشرا</h2>
        <p>أي حساب في أمان يقدر يبيع ويشتري في نفس الوقت. سجّل بالإيميل، والحساب بيتفعّل بموافقة الإدارة.</p>
      </div>
      <div className="auth-main">
        <div className="auth-card">
          <h1>حساب جديد</h1>
          <p className="sub">التسجيل مجاني وبالإيميل بس. الحساب بيتفعّل بموافقة الإدارة قبل أول شرا أو بيع.</p>
          <Suspense fallback={null}>
            <RegisterForm />
          </Suspense>
          <p className="small muted mt-16">
            عندك حساب؟ <Link href="/login" style={{ color: 'var(--teal-600)', fontWeight: 700 }}>ادخل من هنا</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
