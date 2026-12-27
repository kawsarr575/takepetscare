/* Shared security helpers: per-IP rate limiting + same-origin checks.
   The site sits behind the Cloudflare proxy, so the real visitor IP is in
   cf-connecting-ip (Cloudflare sets it and strips client-supplied copies).
   In-memory limits: fine for a single Passenger process; they reset on
   restart and are a spam/abuse brake, not a substitute for Cloudflare WAF. */

export function clientIp(req) {
  const cf = req.headers.get('cf-connecting-ip');
  if (cf) return cf.trim().slice(0, 64);
  const xff = req.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim().slice(0, 64);
  return 'unknown';
}

const buckets = new Map(); // key -> number[] timestamps (ms)
const MAX_KEYS = 10000;

function prune(key, windowMs, now) {
  const arr = (buckets.get(key) || []).filter(t => now - t < windowMs);
  if (arr.length) buckets.set(key, arr); else buckets.delete(key);
  return arr;
}

/* Peek without recording: true if the caller is already over the limit. */
export function rateLimited(key, limit, windowMs) {
  const now = Date.now();
  const arr = prune(key, windowMs, now);
  if (arr.length < limit) return null;
  return Math.max(1, Math.ceil((arr[0] + windowMs - now) / 1000));
}

/* Record one hit. Returns retry-after seconds if this hit exceeds the
   limit, else null. */
export function rateHit(key, limit, windowMs) {
  const now = Date.now();
  if (buckets.size > MAX_KEYS) { // bound memory under IP-spoof floods
    for (const k of buckets.keys()) { prune(k, windowMs, now); if (buckets.size <= MAX_KEYS) break; }
  }
  const arr = prune(key, windowMs, now);
  arr.push(now);
  buckets.set(key, arr);
  if (arr.length <= limit) return null;
  return Math.max(1, Math.ceil((arr[0] + windowMs - now) / 1000));
}

export function tooMany(retryAfter) {
  return Response.json(
    { error: 'Too many requests. Please wait a little and try again.' },
    { status: 429, headers: { 'Retry-After': String(retryAfter || 60) } });
}

/* CSRF defense for state-changing requests: browsers always send Origin on
   POST/PUT/DELETE fetches and forms. If Origin/Referer is present it must
   match the Host the request was made to; Sec-Fetch-Site: cross-site is
   rejected outright. Requests with no Origin (non-browser API clients)
   still pass here but remain behind auth + rate limits. */
export function crossOrigin(req) {
  const sfs = req.headers.get('sec-fetch-site');
  if (sfs === 'cross-site') return true;
  const host = (req.headers.get('x-forwarded-host') || req.headers.get('host') || '').toLowerCase();
  for (const name of ['origin', 'referer']) {
    const v = req.headers.get(name);
    if (!v) continue;
    try {
      if (new URL(v).host.toLowerCase() !== host) return true;
      return false;
    } catch { return true; }
  }
  return false;
}

export function forbidden() {
  return Response.json({ error: 'Forbidden.' }, { status: 403 });
}

/* Reject oversized JSON bodies before parsing (content-length is set by
   browsers and most clients; chunked bodies are still capped by the
   per-field length validation in each route). */
export function bodyTooLarge(req, maxBytes = 16384) {
  const len = Number(req.headers.get('content-length') || 0);
  return len > maxBytes;
}
