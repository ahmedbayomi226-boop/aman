'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function DisputeForm({ orderId }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (reason.trim().length < 5) return setErr('اكتب سبب النزاع بالتفصيل.');
    setBusy(true);
    setErr('');
    try {
      const res = await fetch('/api/orders/' + orderId + '/dispute', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ reason: reason.trim() })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'تعذر فتح النزاع');
      router.refresh();
    } catch (e2) {
      setErr(e2.message);
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button className="btn btn-ghost btn-sm" onClick={() => setOpen(true)}>⚠️ فتح نزاع</button>
    );
  }

  return (
    <form onSubmit={submit} style={{ width: '100%' }} className="stack">
      {err && <div className="error-box">{err}</div>}
      <textarea
        className="input"
        placeholder="اكتب المشكلة: الملف مش زي الوصف، تالف، مش بيفتح…"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
      />
      <div className="row">
        <button className="btn btn-danger btn-sm" disabled={busy}>{busy ? 'بيتم…' : 'تأكيد فتح النزاع'}</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>إلغاء</button>
      </div>
      <p className="small muted">أول ما تفتح نزاع، الملف بيتقفل تاني لحد ما الإدارة تراجع.</p>
    </form>
  );
}

export function ReviewForm({ orderId }) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const res = await fetch('/api/orders/' + orderId + '/review', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ rating, comment })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'تعذر إرسال التقييم');
      router.refresh();
    } catch (e2) {
      setErr(e2.message);
      setBusy(false);
    }
  }

  return (
    <form className="stack" onSubmit={submit}>
      {err && <div className="error-box">{err}</div>}
      <div className="row" style={{ gap: 6 }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setRating(n)}
            style={{ background: 'none', border: 0, fontSize: 26, cursor: 'pointer', color: n <= rating ? '#f0a800' : '#cfd8e4', padding: 0 }}
            aria-label={n + ' نجوم'}
          >
            ★
          </button>
        ))}
      </div>
      <textarea className="input" style={{ minHeight: 80 }} placeholder="قول رأيك في المنتج (اختياري)" value={comment} onChange={(e) => setComment(e.target.value)} />
      <button className="btn btn-primary btn-sm" disabled={busy}>{busy ? 'بيتم…' : 'إرسال التقييم'}</button>
    </form>
  );
}
