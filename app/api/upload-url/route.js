import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { currentUser } from '../../../lib/auth';
import { createUploadUrl, bucketFor, publicUrl } from '../../../lib/storage';

export const runtime = 'nodejs';

const LIMITS = {
  cover: 8 * 1024 * 1024,
  preview: 30 * 1024 * 1024,
  file: 200 * 1024 * 1024,
  receipt: 8 * 1024 * 1024
};

export async function POST(req) {
  try {
    const user = await currentUser();
    if (!user) return NextResponse.json({ error: 'سجّل الدخول الأول.' }, { status: 401 });

    const body = await req.json();
    const kind = String(body.kind || '');
    const size = Number(body.size || 0);
    if (!LIMITS[kind]) return NextResponse.json({ error: 'نوع ملف غير معروف.' }, { status: 400 });
    if (!size || size > LIMITS[kind]) {
      return NextResponse.json({ error: 'حجم الملف أكبر من المسموح (' + Math.round(LIMITS[kind] / 1024 / 1024) + ' ميجا).' }, { status: 400 });
    }

    const rawExt = String(body.filename || '').split('.').pop() || 'bin';
    const ext = rawExt.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8) || 'bin';
    const path = kind + '/' + user.id + '/' + crypto.randomUUID() + '.' + ext;
    const bucket = bucketFor(kind);
    const uploadUrl = await createUploadUrl(bucket, path);

    return NextResponse.json({
      ok: true,
      path,
      uploadUrl,
      publicUrl: kind === 'cover' || kind === 'preview' ? publicUrl(path) : null
    });
  } catch (e) {
    return NextResponse.json({ error: 'تعذر تجهيز الرفع: ' + e.message }, { status: 500 });
  }
}
