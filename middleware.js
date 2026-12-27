import { NextResponse } from 'next/server';
import { crossOrigin } from '@/lib/security';

/* CSRF defense for every state-changing API request (admin actions,
   login, comments, newsletter, analytics): a browser request whose
   Origin/Referer does not match this host, or that the browser itself
   labels cross-site, is rejected before it reaches a route handler.
   Combined with the SameSite=Lax session cookie this blocks forged
   cross-site admin actions. */
export function middleware(req) {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && crossOrigin(req)) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }
  return NextResponse.next();
}

export const config = { matcher: '/api/:path*' };
