import Link from 'next/link';
import { DEMO_TEXT } from '../lib/demo';

export default function DemoBanner() {
  return (
    <div className="demo-banner">
      <div className="container demo-inner">
        <b>⚠️ نسخة تجريبية</b>
        <span>{DEMO_TEXT} مفيش أي تحويل مطلوب، وأي أرقام دفع اتشالت.</span>
        <Link href="/terms">التفاصيل</Link>
      </div>
    </div>
  );
}
