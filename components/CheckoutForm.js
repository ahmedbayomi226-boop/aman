'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { uploadFile } from '../lib/clientUpload';

export default function CheckoutForm({ product, settings }) {
  const router = useRouter();
  const [method, setMethod] = useState('orange');
  const [ref, setRef] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [preview, setPreview] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState('');

  const methods = [
    { key: 'orange', label: 'أورنج كاش (موبينيل كاش)', number: settings.pay_orange || '' },
    { key: 'instapay', label: 'إنستاباي', number: settings.pay_instapay || '' }
  ];

  async function copy(number, key) {
    try {
      await navigator.clipboard.writeText(number);
      setCopied(key);
      setTimeout(() => setCopied(''), 1800);
    } catch (e) {}
  }

  function pick(e) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    if (!f.type.startsWith('image/')) return setErr('ارفع صورة (سكرين شوت) للتحويل.');
    if (f.size > 8 * 1024 * 1024) return setErr('حجم الصورة أكبر من ٨ ميجا.');
    setErr('');
    setReceipt(f);
    setPreview(URL.createObjectURL(f));
  }

  async function submit(e) {
    e.preventDefault();
    setErr('');
    if (!receipt) return setErr('لازم ترفع صورة التحويل.');
    if (!ref.trim()) return setErr('اكتب رقم العملية.');
    setBusy(true);
    try {
      const receiptPath = await uploadFile(receipt, 'receipt');
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ productId: product.id, method, transferRef: ref.trim(), receiptPath })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'تعذر إنشاء الطلب');
      router.push('/orders/' + data.orderId + '?new=1');
    } catch (e2) {
      setErr(e2.message);
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      {err && <div className="error-box">{err}</div>}

      <div className="card">
        <h3 className="card-title">١ — حوّل المبلغ</h3>
        <p className="small muted" style={{ marginBottom: 14 }}>
          اختار الطريقة اللي حوّلت بيها، وحوّل <b>المبلغ بالظبط</b> على الرقم ده.
        </p>

        <div className="stack" style={{ gap: 10 }}>
          {methods.map((m) => (
            <button
              type="button"
              key={m.key}
              onClick={() => setMethod(m.key)}
              className={'pay-method' + (method === m.key ? ' selected' : '')}
            >
              <span className="pm-radio" aria-hidden="true">{method === m.key ? '✓' : ''}</span>
              <span className="pm-body">
                <span className="pm-label">{m.label}</span>
                <span className="pm-number en">{m.number}</span>
              </span>
              <span
                className="copy-btn pm-copy"
                role="button"
                tabIndex={0}
                onClick={(e) => { e.stopPropagation(); copy(m.number, m.key); }}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); copy(m.number, m.key); } }}
              >
                {copied === m.key ? '✓ اتنسخ' : 'نسخ'}
              </span>
            </button>
          ))}
        </div>

        <div className="pay-box mt-16">
          <div className="row-between">
            <div>
              <div className="label">المبلغ المطلوب بالظبط</div>
              <b className="en" style={{ fontSize: 24 }}>{Number(product.price).toFixed(2)} EGP</b>
            </div>
            <div style={{ textAlign: 'left' }}>
              <div className="label">باسم</div>
              <b className="small">{settings.pay_name}</b>
            </div>
          </div>
        </div>
        <p className="hint mt-8">حوّل المبلغ بالظبط — الطلبات بمبلغ مختلف بتترفض.</p>
      </div>

      <div className="card">
        <h3 className="card-title">٢ — أثبت التحويل</h3>
        <div className="field">
          <label>رقم العملية (من رسالة أورنج كاش / إنستاباي)</label>
          <input className="input" dir="ltr" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="مثال: 4829137465" />
        </div>
        <div className="field mt-16">
          <label>صورة التحويل (سكرين شوت)</label>
          <label className={'file-drop' + (receipt ? ' has-file' : '')}>
            <input type="file" accept="image/*" onChange={pick} />
            {receipt ? (
              <>
                <div className="fd-title">✓ {receipt.name}</div>
                <div className="fd-sub">دوس تغيّر الصورة</div>
              </>
            ) : (
              <>
                <div className="fd-title">ارفع سكرين شوت التحويل</div>
                <div className="fd-sub">PNG أو JPG — أقل من ٨ ميجا</div>
              </>
            )}
          </label>
          {preview && <img src={preview} alt="معاينة التحويل" style={{ maxHeight: 220, borderRadius: 12, marginTop: 12 }} />}
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">٣ — ابعت الطلب</h3>
        <p className="small muted">
          بعد ما تبعت، الإدارة بتراجع التحويل وتأكده. أول ما يتأكد، ملف المنتج بيتفتح لك تلقائيًا وبيوصلك إشعار.
        </p>
        <button className="btn btn-primary btn-block btn-lg mt-16" disabled={busy}>
          {busy ? 'بيتم إرسال الطلب…' : 'تأكيد الطلب وإرسال الإثبات'}
        </button>
      </div>
    </form>
  );
}
