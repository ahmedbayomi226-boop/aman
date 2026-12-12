import nodemailer from 'nodemailer';

let transport = null;

function getTransport() {
  if (transport) return transport;
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;
  transport = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass }
  });
  return transport;
}

export function mailConfigured() {
  return !!getTransport();
}

export async function sendMail({ to, subject, text, html }) {
  const t = getTransport();
  if (!t) throw new Error('SMTP مش متظبط');
  const from = process.env.MAIL_FROM || process.env.SMTP_USER;
  const fromName = process.env.MAIL_FROM_NAME || 'أمان';
  return t.sendMail({
    from: '"' + fromName + '" <' + from + '>',
    to,
    subject,
    text,
    html
  });
}

export function baseUrl(req) {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, '');
  const proto = req.headers.get('x-forwarded-proto') || 'https';
  const host = req.headers.get('host') || 'localhost:3000';
  return proto + '://' + host;
}

export function mailLayout(title, bodyHtml) {
  return (
    '<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;background:#f4f7fb;padding:24px">' +
    '<div style="max-width:520px;margin:0 auto;background:#fff;border-radius:16px;padding:28px;border:1px solid #e3e9f2">' +
    '<div style="font-size:22px;font-weight:800;color:#092B5E;margin-bottom:6px">أمان</div>' +
    '<div style="height:3px;width:56px;background:#0F9FA8;border-radius:2px;margin-bottom:20px"></div>' +
    '<h2 style="color:#092B5E;font-size:18px;margin:0 0 14px">' + title + '</h2>' +
    '<div style="color:#26374d;font-size:14px;line-height:1.9">' + bodyHtml + '</div>' +
    '<div style="margin-top:24px;padding-top:14px;border-top:1px solid #eef2f8;color:#8a99ac;font-size:12px">' +
    'أمان — سوق المنتجات الرقمية بوسيط ضمان</div>' +
    '</div></div>'
  );
}
