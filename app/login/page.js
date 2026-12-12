import Link from 'next/link';
import { Suspense } from 'react';
import { LoginForm } from '../../components/AuthForms';

export const metadata = { title: 'دخول | أمان' };

export default function LoginPage() {
  return (
    <div className="auth-wrap">
      <div className="auth-side">
        <img src="/brand/primary.svg" alt="أمان" style={{ height: 150, width: 'auto' }} />
        <h2>بعت واشتري وانت مطمن</h2>
        <p>أمان فكرته وسيط ضمان بين البائع والمشتري. النسخة الحالية تجريبية — بتعرض الشكل والفكرة بس، من غير أي فلوس حقيقية.</p>
      </div>
      <div className="auth-main">
        <div className="auth-card">
          <h1>دخول</h1>
          <p className="sub">ادخل بحسابك عشان تتابع طلباتك أو تعرض منتجاتك.</p>
          <Suspense fallback={null}>
            <LoginForm />
          </Suspense>
          <p className="small muted mt-12" style={{ textAlign: 'center' }}>
            <Link href="/forgot" style={{ color: 'var(--teal-600)', fontWeight: 700 }}>نسيت كلمة السر؟</Link>
          </p>
          <p className="small muted mt-16">
            معندكش حساب؟ <Link href="/register" style={{ color: 'var(--teal-600)', fontWeight: 700 }}>اعمل حساب جديد</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
