import './globals.css';
import Header from '../components/Header';
import Footer from '../components/Footer';
import DemoBanner from '../components/DemoBanner';
import { DEMO_MODE } from '../lib/demo';
import { currentUser } from '../lib/auth';
import { one } from '../lib/db';

export const metadata = {
  title: 'أمان | سوق المنتجات الرقمية بوسيط ضمان',
  description: 'سوق منتجات رقمية عربي بفكرة وسيط الضمان. نسخة تجريبية — مفيش استلام فلوس ومفيش تحويل حقيقي.',
  manifest: '/manifest.webmanifest',
  applicationName: 'أمان',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'أمان' },
  icons: { icon: '/icons/icon-192.png', apple: '/icons/apple-touch-icon.png' }
};

export const viewport = {
  themeColor: '#092B5E',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5
};

export default async function RootLayout({ children }) {
  const user = await currentUser();
  let unread = 0;
  if (user) {
    try {
      const r = await one('select count(*)::int as c from notifications where user_id=$1 and read=false', [user.id]);
      unread = r ? r.c : 0;
    } catch (e) {}
  }
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Alexandria:wght@300;400;500;600;700;800&family=Sora:wght@400;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {DEMO_MODE && <DemoBanner />}
        <Header user={user} unread={unread} />
        <main>{children}</main>
        <Footer />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})})}"
          }}
        />
      </body>
    </html>
  );
}
