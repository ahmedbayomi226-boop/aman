'use client';
import Link from 'next/link';
import { useState } from 'react';

export default function Header({ user, unread }) {
  const [open, setOpen] = useState(false);
  const initial = (user && user.name ? user.name.trim().charAt(0) : '؟');

  const links = (
    <>
      <Link href="/" onClick={() => setOpen(false)}>الرئيسية</Link>
      <Link href="/sell" onClick={() => setOpen(false)}>بيع منتجك</Link>
      {user && <Link href="/dashboard" onClick={() => setOpen(false)}>حسابي</Link>}
      {user && user.is_admin && <Link href="/admin" onClick={() => setOpen(false)}>لوحة الإدارة</Link>}
    </>
  );

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="أمان">
          <img src="/brand/horizontal.svg" alt="أمان" />
        </Link>
        <nav className="nav">{links}</nav>
        <div className="header-actions">
          {user ? (
            <>
              <Link href="/dashboard?tab=notifications" className="bell" aria-label="الإشعارات">
                <span aria-hidden="true">🔔</span>
                {unread > 0 && <span className="bell-dot">{unread > 9 ? '9+' : unread}</span>}
              </Link>
              <Link href="/dashboard" className="avatar" aria-label="حسابي">
                {initial}
              </Link>
              <form action="/api/auth/logout" method="post" className="hide-sm">
                <button className="btn btn-ghost btn-sm" type="submit">خروج</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost btn-sm">دخول</Link>
              <Link href="/register" className="btn btn-primary btn-sm">حساب جديد</Link>
            </>
          )}
          <button className="burger" onClick={() => setOpen(!open)} aria-label="القائمة">
            ☰
          </button>
        </div>
      </div>
      {user && !user.email_verified && (
        <div className="verify-bar">
          إيميلك لسه مش متأكد —{' '}
          <Link href="/verify" style={{ textDecoration: 'underline', fontWeight: 700 }}>أكده دلوقتي</Link>{' '}
          عشان تقدر تشتري وتبيع.
        </div>
      )}
      <div className={'mobile-nav' + (open ? ' open' : '')}>
        {links}
        {user ? (
          <form action="/api/auth/logout" method="post">
            <button className="btn btn-ghost btn-sm mt-8" type="submit">خروج</button>
          </form>
        ) : (
          <div className="row mt-8">
            <Link href="/login" className="btn btn-ghost btn-sm">دخول</Link>
            <Link href="/register" className="btn btn-primary btn-sm">حساب جديد</Link>
          </div>
        )}
      </div>
    </header>
  );
}
