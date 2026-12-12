const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

export const PUBLIC_BUCKET = process.env.SUPABASE_PUBLIC_BUCKET || 'aman-public';
export const PRIVATE_BUCKET = process.env.SUPABASE_PRIVATE_BUCKET || 'aman-private';

function headers(extra = {}) {
  return {
    apikey: SERVICE_KEY,
    Authorization: 'Bearer ' + SERVICE_KEY,
    ...extra
  };
}

export function isPublicKind(kind) {
  return kind === 'cover' || kind === 'preview';
}

export function bucketFor(kind) {
  return isPublicKind(kind) ? PUBLIC_BUCKET : PRIVATE_BUCKET;
}

export function publicUrl(path) {
  if (!path) return null;
  if (/^https?:\/\//.test(path)) return path;
  return SUPABASE_URL + '/storage/v1/object/public/' + PUBLIC_BUCKET + '/' + path;
}

export async function createUploadUrl(bucket, path) {
  const res = await fetch(
    SUPABASE_URL + '/storage/v1/object/upload/sign/' + bucket + '/' + path,
    {
      method: 'POST',
      headers: headers({ 'content-type': 'application/json' }),
      body: JSON.stringify({ expiresIn: 3600 })
    }
  );
  if (!res.ok) throw new Error('upload sign failed: ' + (await res.text()).slice(0, 200));
  const data = await res.json();
  const url = String(data.url || '');
  return url.startsWith('http') ? url : SUPABASE_URL + '/storage/v1' + url;
}

export async function createDownloadUrl(bucket, path, expiresIn = 300) {
  const res = await fetch(
    SUPABASE_URL + '/storage/v1/object/sign/' + bucket + '/' + path,
    {
      method: 'POST',
      headers: headers({ 'content-type': 'application/json' }),
      body: JSON.stringify({ expiresIn })
    }
  );
  if (!res.ok) throw new Error('download sign failed: ' + (await res.text()).slice(0, 200));
  const data = await res.json();
  const url = String(data.signedURL || data.signedUrl || '');
  return url.startsWith('http') ? url : SUPABASE_URL + '/storage/v1' + url;
}

export async function removeObject(bucket, path) {
  try {
    await fetch(SUPABASE_URL + '/storage/v1/object/' + bucket + '/' + path, {
      method: 'DELETE',
      headers: headers()
    });
  } catch (e) {}
}
