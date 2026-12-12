'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ProfileForm({ user }) {
  const router = useRouter();
  const [name, setName] = useState(user.name || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name, phone })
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

  return (
    <form className="form" onSubmit={submit}>
      {msg && <div className="ok-box">{msg}</div>}
      {err && <div className="error-box">{err}</div>}
      <div className="field">
        <label>الاسم</label>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div className="field">
        <label>رقم الموبايل (اختياري)</label>
        <input className="input" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01xxxxxxxxx" />
      </div>
      <div className="field">
        <label>البريد الإلكتروني</label>
        <input className="input" dir="ltr" value={user.email} disabled />
      </div>
      <button className="btn btn-primary" disabled={busy}>{busy ? 'بيتم الحفظ…' : 'حفظ'}</button>
    </form>
  );
}
