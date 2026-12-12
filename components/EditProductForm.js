'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { uploadFile } from '../lib/clientUpload';

export default function EditProductForm({ product, coverUrl, previewUrl }) {
  const router = useRouter();
  const [title, setTitle] = useState(product.title);
  const [description, setDescription] = useState(product.description);
  const [price, setPrice] = useState(String(product.price));
  const [status, setStatus] = useState(product.status);
  const [cover, setCover] = useState(null);
  const [previewFile, setPreviewFile] = useState(null);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function save(e) {
    e.preventDefault();
    setErr('');
    setMsg('');
    setBusy(true);
    try {
      const payload = { title, description, price: Number(price), status };
      if (cover) payload.coverPath = await uploadFile(cover, 'cover');
      if (previewFile) payload.previewPath = await uploadFile(previewFile, 'preview');

      const res = await fetch('/api/products/' + product.id, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'تعذر الحفظ');
      setMsg('تم الحفظ.');
      router.refresh();
    } catch (e2) {
      setErr(e2.message);
    }
    setBusy(false);
  }

  async function remove() {
    if (!confirm('متأكد إنك عايز تحذف المنتج؟')) return;
    setErr('');
    setBusy(true);
    try {
      const res = await fetch('/api/products/' + product.id, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'تعذر الحذف');
      router.push('/dashboard?tab=products');
      router.refresh();
    } catch (e2) {
      setErr(e2.message);
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={save}>
      {err && <div className="error-box">{err}</div>}
      {msg && <div className="ok-box">{msg}</div>}

      <div className="card">
        <h3 className="card-title">بيانات المنتج</h3>
        <div className="field">
          <label>اسم المنتج</label>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>
        <div className="field mt-16">
          <label>الوصف</label>
          <textarea className="input" value={description} onChange={(e) => setDescription(e.target.value)} required />
        </div>
        <div className="input-row mt-16">
          <div className="field">
            <label>السعر (ج.م)</label>
            <input className="input" type="number" min="1" dir="ltr" value={price} onChange={(e) => setPrice(e.target.value)} required />
          </div>
          <div className="field">
            <label>حالة العرض</label>
            <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="active">معروض في السوق</option>
              <option value="hidden">مخفي</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">الصور</h3>
        <div className="field">
          <label>صورة الغلاف</label>
          {coverUrl && !cover && <img src={coverUrl} alt="" style={{ maxHeight: 160, borderRadius: 12, marginBottom: 10 }} />}
          <label className={'file-drop' + (cover ? ' has-file' : '')}>
            <input type="file" accept="image/*" onChange={(e) => setCover(e.target.files[0] || null)} />
            <div className="fd-title">{cover ? '✓ ' + cover.name : 'استبدل صورة الغلاف'}</div>
          </label>
        </div>
        <div className="field mt-16">
          <label>المعاينة (اختياري)</label>
          {previewUrl && !previewFile && (
            <a href={previewUrl} target="_blank" rel="noreferrer" className="small" style={{ color: 'var(--teal-600)', fontWeight: 700 }}>
              شوف المعاينة الحالية
            </a>
          )}
          <label className={'file-drop' + (previewFile ? ' has-file' : '')}>
            <input type="file" accept="image/*,application/pdf" onChange={(e) => setPreviewFile(e.target.files[0] || null)} />
            <div className="fd-title">{previewFile ? '✓ ' + previewFile.name : 'استبدل المعاينة'}</div>
          </label>
        </div>
        <p className="hint mt-8">ملف المنتج نفسه مش بيتغير من هنا — لو محتاج تستبدله، اعمل إعلان جديد واخفي القديم.</p>
      </div>

      <div className="row" style={{ gap: 10 }}>
        <button className="btn btn-primary btn-lg" disabled={busy}>{busy ? '…' : 'حفظ التعديلات'}</button>
        <button type="button" className="btn btn-danger" onClick={remove} disabled={busy}>حذف المنتج</button>
      </div>
    </form>
  );
}
