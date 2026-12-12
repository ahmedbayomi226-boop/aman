export async function uploadFile(file, kind) {
  const signRes = await fetch('/api/upload-url', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      kind,
      filename: file.name,
      contentType: file.type || 'application/octet-stream',
      size: file.size
    })
  });
  const signed = await signRes.json();
  if (!signRes.ok) throw new Error(signed.error || 'تعذر تجهيز رفع الملف');

  const put = await fetch(signed.uploadUrl, {
    method: 'PUT',
    headers: {
      'content-type': file.type || 'application/octet-stream',
      'x-upsert': 'true'
    },
    body: file
  });
  if (!put.ok) throw new Error('فشل رفع الملف — جرّب تاني');
  return signed.path;
}
