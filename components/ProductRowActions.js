'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ProductRowActions({ id, status }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    try {
      await fetch('/api/products/' + id, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ status: status === 'active' ? 'hidden' : 'active' })
      });
      router.refresh();
    } catch (e) {}
    setBusy(false);
  }

  return (
    <div className="row" style={{ gap: 6 }}>
      <Link href={'/product/' + id + '/edit'} className="btn btn-ghost btn-sm">تعديل</Link>
      <button className="btn btn-ghost btn-sm" onClick={toggle} disabled={busy}>
        {status === 'active' ? 'إخفاء' : 'إظهار'}
      </button>
    </div>
  );
}
