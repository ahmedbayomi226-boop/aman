'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function OrderActionButtons({ orderId, status, payout }) {
  const router = useRouter();
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState('');
  const [showReject, setShowReject] = useState(false);

  async function act(action, extra) {
    setBusy(action);
    try {
      const res = await fetch('/api/admin/orders/' + orderId, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action, note: extra || '' })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'فشل التنفيذ');
      router.refresh();
    } catch (e) {
      alert(e.message);
    }
    setBusy('');
  }

  if (status === 'pending') {
    return (
      <div className="stack" style={{ gap: 8 }}>
        <div className="row wrap">
          <button className="btn btn-primary btn-sm" onClick={() => act('confirm')} disabled={!!busy}>
            {busy === 'confirm' ? '…' : '✓ تأكيد'}
          </button>
          <button className="btn btn-danger btn-sm" onClick={() => setShowReject(!showReject)} disabled={!!busy}>
            ✕ رفض
          </button>
        </div>
        {showReject && (
          <div className="stack" style={{ gap: 6 }}>
            <input className="input" style={{ padding: '8px 10px', fontSize: 13 }} placeholder="سبب الرفض" value={note} onChange={(e) => setNote(e.target.value)} />
            <button className="btn btn-danger btn-sm" onClick={() => act('reject', note)} disabled={!!busy}>تأكيد الرفض</button>
          </div>
        )}
      </div>
    );
  }

  if (status === 'confirmed' && payout !== 'paid') {
    return (
      <button className="btn btn-navy btn-sm" onClick={() => act('payout')} disabled={!!busy}>
        {busy === 'payout' ? '…' : '💰 تم التحويل للبائع'}
      </button>
    );
  }

  if (status === 'disputed') {
    return (
      <div className="row wrap" style={{ gap: 6 }}>
        <button className="btn btn-primary btn-sm" onClick={() => act('reopen')} disabled={!!busy}>افتح الملف للمشتري</button>
        <button className="btn btn-danger btn-sm" onClick={() => act('refund')} disabled={!!busy}>ارجّع المبلغ للمشتري</button>
      </div>
    );
  }

  return <span className="small muted">—</span>;
}

export function SettingsForm({ settings }) {
  const router = useRouter();
  const [orange, setOrange] = useState(settings.pay_orange || '');
  const [instapay, setInstapay] = useState(settings.pay_instapay || '');
  const [name, setName] = useState(settings.pay_name || '');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    const res = await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ pay_orange: orange, pay_instapay: instapay, pay_name: name })
    });
    const data = await res.json();
    setMsg(res.ok ? 'تم الحفظ.' : data.error || 'فشل الحفظ');
    setBusy(false);
    router.refresh();
  }

  return (
    <form className="form" onSubmit={submit}>
      {msg && <div className="ok-box">{msg}</div>}
      <div className="field">
        <label>رقم أورنج كاش</label>
        <input className="input" dir="ltr" value={orange} onChange={(e) => setOrange(e.target.value)} />
      </div>
      <div className="field">
        <label>رقم إنستاباي</label>
        <input className="input" dir="ltr" value={instapay} onChange={(e) => setInstapay(e.target.value)} />
      </div>
      <div className="field">
        <label>الاسم اللي يظهر للمشتري</label>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <button className="btn btn-primary" disabled={busy}>{busy ? '…' : 'حفظ'}</button>
    </form>
  );
}
