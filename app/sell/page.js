import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentUser } from '../../lib/auth';
import SellForm from '../../components/SellForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'بيع منتج | أمان' };

export default async function SellPage() {
  const user = await currentUser();
  if (!user) redirect('/login?next=/sell');
  if (!user.email_verified) redirect('/verify');

  return (
    <div>
      <div className="container page-head">
        <div className="small muted"><Link href="/">الرئيسية</Link> / <span>بيع منتج</span></div>
        <h1 className="mt-8">اعرض منتجك الرقمي</h1>
        <p>ارفع الملف مرة واحدة — أمان يخزنه خاص، والمشتري يستلمه بعد تأكيد الدفع بس.</p>
      </div>
      <div className="container-sm" style={{ paddingBottom: 20 }}>
        <SellForm />
      </div>
    </div>
  );
}
