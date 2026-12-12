import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { one } from '../../../../lib/db';
import { currentUser } from '../../../../lib/auth';
import { publicUrl } from '../../../../lib/storage';
import EditProductForm from '../../../../components/EditProductForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'تعديل منتج | أمان' };

export default async function EditProductPage({ params }) {
  const user = await currentUser();
  if (!user) redirect('/login?next=/product/' + params.id + '/edit');
  if (!user.email_verified) redirect('/verify');

  const product = await one('select * from products where id = $1', [params.id]);
  if (!product) notFound();
  if (product.seller_id !== user.id && !user.is_admin) notFound();

  return (
    <div>
      <div className="container page-head">
        <div className="small muted">
          <Link href="/dashboard?tab=products">منتجاتي</Link> / <span>تعديل</span>
        </div>
        <h1 className="mt-8">تعديل المنتج</h1>
        <p>غيّر الاسم أو الوصف أو السعر، أو اخفي المنتج مؤقتًا.</p>
      </div>
      <div className="container-sm" style={{ paddingBottom: 20 }}>
        <EditProductForm product={product} coverUrl={publicUrl(product.cover_path)} previewUrl={publicUrl(product.preview_path)} />
      </div>
    </div>
  );
}
