'use client';
import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get('next') || '/dashboard';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'تعذر الدخول');
      router.push(data.redirect || next);
      router.refresh();
    } catch (e) {
      setErr(e.message);
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      {err && <div className="error-box">{err}</div>}
      <div className="field">
        <label>البريد الإلكتروني</label>
        <input className="input" type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div className="field">
        <label>كلمة السر</label>
        <input className="input" type="password" dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </div>
      <button className="btn btn-primary btn-block btn-lg" disabled={busy}>
        {busy ? 'بيتم الدخول…' : 'دخول'}
      </button>
    </form>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get('next') || '/dashboard';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name, email, password, phone })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'تعذر إنشاء الحساب');
      router.push(data.redirect || '/verify');
      router.refresh();
    } catch (e) {
      setErr(e.message);
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      {err && <div className="error-box">{err}</div>}
      <div className="field">
        <label>الاسم</label>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div className="field">
        <label>البريد الإلكتروني</label>
        <input className="input" type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div className="field">
        <label>كلمة السر</label>
        <input className="input" type="password" dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
        <div className="hint">٦ حروف أو أرقام على الأقل.</div>
      </div>
      <div className="field">
        <label>رقم الموبايل (اختياري)</label>
        <input className="input" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01xxxxxxxxx" />
        <div className="hint">مش مطلوب للدخول — بتضيفه في البروفايل وقت ما تحب.</div>
      </div>
      <button className="btn btn-primary btn-block btn-lg" disabled={busy}>
        {busy ? 'بيتم الإنشاء…' : 'إنشاء حساب'}
      </button>
    </form>
  );
}
