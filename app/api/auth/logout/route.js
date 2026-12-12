import { NextResponse } from 'next/server';
import { SESSION_COOKIE } from '../../../../lib/auth';

export const runtime = 'nodejs';

export async function POST(req) {
  const res = NextResponse.redirect(new URL('/', req.url), { status: 303 });
  res.cookies.set(SESSION_COOKIE, '', { path: '/', maxAge: 0 });
  return res;
}

export async function GET(req) {
  return POST(req);
}
