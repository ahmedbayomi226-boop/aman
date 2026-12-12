'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminUserActions({ userId, verified }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState('');
  const [copied, setCopied] = useState(false);

  async function call(action) {
    setBusy(true);
    try {
      const res = await fetch('/api/admin/users/' + userId, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'فشل');
      if (action === 'reset_link') setLink(data.link);
      else router.refresh();
    } catch (e) {
      alert(e.message);
    }
    setBusy(false);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (e) {}
  }

  return (
    <div className="stack" style={{ gap: 6 }}>
      <div className="row wrap" style={{ gap: 6 }}>
        {verified ? (
          <button className="btn btn-ghost btn-sm" onClick={() => call('unapprove')} disabled={busy}>إلغاء التفعيل</button>
        ) : (
          <button className="btn btn-primary btn-sm" onClick={() => call('approve')} disabled={busy}>✓ تفعيل الحساب</button>
        )}
        <button className="btn btn-ghost btn-sm" onClick={() => call('reset_link')} disabled={busy}>لينك استعادة الباسورد</button>
      </div>
      {link && (
        <div className="ok-box small" style={{ wordBreak: 'break-all' }}>
          <div style={{ marginBottom: 6 }}>ابعت اللينك ده للمستخدم (صالح ٢٤ ساعة):</div>
          <code className="en" style={{ fontSize: 11.5 }}>{link}</code>
          <div className="mt-8">
            <button className="btn btn-navy btn-sm" onClick={copy}>{copied ? '✓ اتنسخ' : 'نسخ اللينك'}</button>
          </div>
        </div>
      )}
    </div>
  );
}
