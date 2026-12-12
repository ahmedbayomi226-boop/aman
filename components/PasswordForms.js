'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function ForgotForm() {
  const [email, setEmail] = useState('');
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const res = await fetch('/api/auth/forgot', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'تعذر الإرسال');
      setDone(true);
    } catch (e2) {
      setErr(e2.message);
    }
    setBusy(false);
  }

  if (done) {
    return (
      <div className="ok-box">
        لو الإيميل ده مسجل عندنا، بعتنالك لينك إعادة تعيين كلمة السر. شوف صندوق الوارد (أو السبام).
      </div>
    );
  }

  return (
    <form className="form" onSubmit={submit}>
      {err && <div className="error-box">{err}</div>}
      <div className="field">
        <label>البريد الإلكتروني</label>
        <input className="input" dir="ltr" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <button className="btn btn-primary btn-block btn-lg" disabled={busy}>
        {busy ? '…' : 'ابعت لينك إعادة التعيين'}
      </button>
    </form>
  );
}

export function ResetForm({ token }) {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setErr('');
    if (password !== confirm) return setErr('كلمتين السر مش متطابقين.');
    setBusy(true);
    try {
      const res = await fetch('/api/auth/reset', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ token, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'تعذر الحفظ');
      router.push('/login?reset=1');
    } catch (e2) {
      setErr(e2.message);
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      {err && <div className="error-box">{err}</div>}
      <div className="field">
        <label>كلمة السر الجديدة</label>
        <input className="input" dir="ltr" type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
      </div>
      <div className="field">
        <label>أكد كلمة السر</label>
        <input className="input" dir="ltr" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} minLength={6} required />
      </div>
      <button className="btn btn-primary btn-block btn-lg" disabled={busy}>
        {busy ? '…' : 'حفظ كلمة السر'}
      </button>
    </form>
  );
}
