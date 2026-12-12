import crypto from 'crypto';
import { cookies } from 'next/headers';
import { one } from './db';

const SECRET = process.env.SESSION_SECRET || 'aman-dev-secret';
const COOKIE = 'aman_session';
const MAX_AGE = 60 * 60 * 24 * 30;

export function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(pw), salt, 64).toString('hex');
  return 'scrypt$' + salt + '$' + hash;
}

export function verifyPassword(pw, stored) {
  try {
    const parts = String(stored || '').split('$');
    if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
    const calc = crypto.scryptSync(String(pw), parts[1], 64).toString('hex');
    const a = Buffer.from(calc, 'hex');
    const b = Buffer.from(parts[2], 'hex');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch (e) {
    return false;
  }
}

function sign(payload) {
  return crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
}

export function createSessionValue(userId) {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, exp: Date.now() + MAX_AGE * 1000 })
  ).toString('base64url');
  return payload + '.' + sign(payload);
}

export function readSessionValue(value) {
  if (!value) return null;
  const idx = value.lastIndexOf('.');
  if (idx < 1) return null;
  const payload = value.slice(0, idx);
  const sig = value.slice(idx + 1);
  if (sign(payload) !== sig) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data || !data.uid || !data.exp || data.exp < Date.now()) return null;
    return data;
  } catch (e) {
    return null;
  }
}

export const SESSION_COOKIE = COOKIE;
export const SESSION_MAX_AGE = MAX_AGE;

export async function currentUser() {
  try {
    const raw = cookies().get(COOKIE)?.value;
    const session = readSessionValue(raw);
    if (!session) return null;
    const user = await one(
      'select id, email, name, phone, is_admin, email_verified, created_at from users where id = $1',
      [session.uid]
    );
    return user;
  } catch (e) {
    return null;
  }
}
