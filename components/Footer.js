import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <Link href="/" className="brand">
          <img src="/brand/horizontal.svg" alt="أمان" />
        </Link>
        <div className="footer-links">
          <Link href="/terms">شروط الاستخدام</Link>
          <Link href="/privacy">الخصوصية</Link>
          <Link href="/refund">الاسترجاع والنزاعات</Link>
          <Link href="/sell">بيع منتجك</Link>
        </div>
        <div className="small muted">© {new Date().getFullYear()} أمان — سوق المنتجات الرقمية</div>
      </div>
    </footer>
  );
}
