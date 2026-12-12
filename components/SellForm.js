'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { uploadFile } from '../lib/clientUpload';

export default function SellForm() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [cover, setCover] = useState(null);
  const [previewFile, setPreviewFile] = useState(null);
  const [file, setFile] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState('');
  const [coverUrl, setCoverUrl] = useState(null);

  function pickCover(e) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    if (!f.type.startsWith('image/')) return setErr('صورة الغلاف لازم تكون صورة.');
    setErr('');
    setCover(f);
    setCoverUrl(URL.createObjectURL(f));
  }

  async function submit(e) {
    e.preventDefault();
    setErr('');
    if (!cover) return setErr('ارفع صورة غلاف للمنتج.');
    if (!file) return setErr('ارفع ملف المنتج نفسه.');
    const priceNum = Number(price);
    if (!priceNum || priceNum <= 0) return setErr('اكتب سعر صحيح.');

    try {
      setBusy('بيرفع صورة الغلاف…');
      const coverPath = await uploadFile(cover, 'cover');

      let previewPath = null;
      if (previewFile) {
        setBusy('بيرفع المعاينة…');
        previewPath = await uploadFile(previewFile, 'preview');
      }

      setBusy('بيرفع ملف المنتج (مقفول)…');
      const filePath = await uploadFile(file, 'file');

      setBusy('بيتم إنشاء الإعلان…');
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          price: priceNum,
          coverPath,
          previewPath,
          filePath,
          fileName: file.name,
          fileSize: file.size
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'تعذر إنشاء الإعلان');
      router.push('/product/' + data.productId);
    } catch (e2) {
      setErr(e2.message);
      setBusy('');
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      {err && <div className="error-box">{err}</div>}

      <div className="card">
        <h3 className="card-title">بيانات المنتج</h3>
        <div className="field">
          <label>اسم المنتج</label>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="مثال: قالب سيرة ذاتية احترافي — ٥ تصميمات" required />
        </div>
        <div className="field mt-16">
          <label>الوصف</label>
          <textarea className="input" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="اكتب إيه اللي جوه الملف، ولأي حد ينفع، وإيه اللي المشتري هيستلمه." required />
        </div>
        <div className="field mt-16">
          <label>السعر (بالجنيه المصري)</label>
          <input className="input" type="number" min="1" step="1" dir="ltr" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="150" required />
          <div className="hint">المشتري بيحوّل المبلغ ده بالظبط على فودافون كاش أو إنستاباي.</div>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">صور المنتج</h3>
        <div className="field">
          <label>صورة الغلاف</label>
          <label className={'file-drop' + (cover ? ' has-file' : '')}>
            <input type="file" accept="image/*" onChange={pickCover} />
            <div className="fd-title">{cover ? '✓ ' + cover.name : 'ارفع صورة غلاف'}</div>
            <div className="fd-sub">هي اللي تظهر في السوق</div>
          </label>
          {coverUrl && <img src={coverUrl} alt="" style={{ maxHeight: 200, borderRadius: 12, marginTop: 12 }} />}
        </div>
        <div className="field mt-16">
          <label>معاينة اختيارية (صورة أو PDF)</label>
          <label className={'file-drop' + (previewFile ? ' has-file' : '')}>
            <input type="file" accept="image/*,application/pdf" onChange={(e) => setPreviewFile(e.target.files[0] || null)} />
            <div className="fd-title">{previewFile ? '✓ ' + previewFile.name : 'ارفع معاينة'}</div>
            <div className="fd-sub">حاجة بسيطة تبيّن جودة الشغل — متعرضة للعامة</div>
          </label>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">ملف المنتج (المقفول)</h3>
        <label className={'file-drop' + (file ? ' has-file' : '')}>
          <input type="file" onChange={(e) => setFile(e.target.files[0] || null)} />
          <div className="fd-title">{file ? '✓ ' + file.name : 'ارفع الملف اللي المشتري هيستلمه'}</div>
          <div className="fd-sub">PDF / ZIP / أي ملف — لحد ٢٠٠ ميجا. الملف بيتخزن خاص ومحدش يوصله غير بعد تأكيد الدفع.</div>
        </label>
      </div>

      <button className="btn btn-primary btn-block btn-lg" disabled={!!busy}>
        {busy || 'نشر المنتج'}
      </button>
      <p className="small muted" style={{ textAlign: 'center' }}>
        بالنشر إنت موافق على شروط الاستخدام. (نسخة تجريبية — مفيش فلوس حقيقية.)
      </p>
    </form>
  );
}
