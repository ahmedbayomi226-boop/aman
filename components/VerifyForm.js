'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function VerifyForm({ email, mailSent }) {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState(mailSent ? '' : 'الإيميل مش اتبعت أوتوماتيك — دوس «ابعت الكود تاني».');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ code: code.trim() })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'تعذر التأكيد');
      router.push('/dashboard');
      router.refresh();
    } catch (e2) {
      setErr(e2.message);
      setBusy(false);
    }
  }

  async function resend() {
    setErr('');
    setMsg('');
    setBusy(true);
    try {
      const res = await fetch('/api/auth/resend-verify', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'تعذر الإرسال');
      setMsg('بعتنالك كود جديد على ' + email);
    } catch (e2) {
      setErr(e2.message);
    }
    setBusy(false);
  }

  return (
    <form className="form" onSubmit={submit}>
      {err && <div className="error-box">{err}</div>}
      {msg && <div className="ok-box">{msg}</div>}
      <div className="field">
        <label>كود التأكيد (٦ أرقام)</label>
        <input className="input en" dir="ltr" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} placeholder="123456" />
        <div className="hint">الكود بيوصل على {email} وصالح ١٥ دقيقة.</div>
      </div>
      <button className="btn btn-primary btn-block btn-lg" disabled={busy || code.length < 6}>
        {busy ? '…' : 'تأكيد الحساب'}
      </button>
      <button type="button" className="btn btn-ghost btn-block" onClick={resend} disabled={busy}>
        ابعت الكود تاني
      </button>
    </form>
  );
}
