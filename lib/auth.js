import crypto from 'node:crypto';

const COOKIE = 'jr_admin';
const SESSION_DAYS = 14;

function secret() {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) throw new Error('ADMIN_PASSWORD is not set in Vercel environment variables.');
  // Changing ADMIN_PASSWORD logs everyone out.
  return crypto.createHash('sha256').update('jamilrealty-admin:' + pw).digest();
}

function sign(value) {
  return crypto.createHmac('sha256', secret()).update(value).digest('base64url');
}

function safeEqual(a, b) {
  const ba = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

export function passwordMatches(input) {
  const pw = process.env.ADMIN_PASSWORD || '';
  if (!pw) return false;
  const a = crypto.createHash('sha256').update(String(input || '')).digest();
  const b = crypto.createHash('sha256').update(pw).digest();
  return crypto.timingSafeEqual(a, b);
}

export function sessionCookie() {
  const expires = Date.now() + SESSION_DAYS * 864e5;
  const token = `${expires}.${sign(String(expires))}`;
  return `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_DAYS * 86400}`;
}

export function clearCookie() {
  return `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
}

export function isLoggedIn(req) {
  const header = req.headers.cookie || '';
  const match = header.split(/;\s*/).find((c) => c.startsWith(COOKIE + '='));
  if (!match) return false;
  const [expires, sig] = match.slice(COOKIE.length + 1).split('.');
  if (!expires || !sig || Number(expires) < Date.now()) return false;
  try {
    return safeEqual(sig, sign(expires));
  } catch {
    return false;
  }
}

// Returns true if the request may continue; otherwise sends 401.
export function requireAdmin(req, res) {
  if (isLoggedIn(req)) return true;
  res.status(401).json({ error: 'Not logged in' });
  return false;
}

export async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}');
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}
