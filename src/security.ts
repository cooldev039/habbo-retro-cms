import type http from 'node:http';
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { config } from './config.js';

export class HttpBodyError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
  }
}

export const BASE_SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

export function buildCspHeader(): string {
  return [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https: http:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
  ].join('; ');
}

export function hashPassword(password: string): string {
  return bcrypt.hashSync(password, 10);
}

export function verifyPassword(password: string, stored: string): boolean {
  if (!password || !stored) return false;
  if (stored.startsWith('$2y$') || stored.startsWith('$2a$') || stored.startsWith('$2b$')) {
    const normalized = stored.startsWith('$2y$') ? `$2a$${stored.slice(4)}` : stored;
    try {
      return bcrypt.compareSync(password, normalized);
    } catch {
      return false;
    }
  }
  if (stored.startsWith('scrypt:')) {
    const [, salt, hashHex] = stored.split(':');
    if (!salt || !hashHex) return false;
    const derived = scryptSync(password, salt, 64);
    const expected = Buffer.from(hashHex, 'hex');
    return derived.length === expected.length && timingSafeEqual(derived, expected);
  }
  const colonIdx = stored.indexOf(':');
  if (colonIdx > 0 && colonIdx < 48) {
    const salt = stored.slice(0, colonIdx);
    const hashHex = stored.slice(colonIdx + 1);
    if (/^[0-9a-f]{32}$/i.test(salt) && /^[0-9a-f]{128}$/i.test(hashHex)) {
      const derived = scryptSync(password, salt, 64);
      const expected = Buffer.from(hashHex, 'hex');
      return derived.length === expected.length && timingSafeEqual(derived, expected);
    }
  }
  return false;
}

export function isSafeImageUrl(raw: string): boolean {
  const s = String(raw ?? '').trim();
  if (!s) return false;
  if (s.startsWith('/')) return !s.startsWith('//');
  try {
    const u = new URL(s);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getClientIp(req: http.IncomingMessage): string {
  const remote = req.socket.remoteAddress ?? '127.0.0.1';
  return remote.startsWith('::ffff:') ? remote.slice(7) : remote;
}

export function isSameOriginMutation(req: http.IncomingMessage): boolean {
  const host = String(req.headers.host ?? '').trim().toLowerCase();
  if (!host) return false;
  const origin = String(req.headers.origin ?? '').trim().toLowerCase();
  if (origin) {
    try {
      return new URL(origin).host.toLowerCase() === host;
    } catch {
      return false;
    }
  }
  const referer = String(req.headers.referer ?? '').trim().toLowerCase();
  if (referer) {
    try {
      return new URL(referer).host.toLowerCase() === host;
    } catch {
      return false;
    }
  }
  const fetchSite = String(req.headers['sec-fetch-site'] ?? '').trim().toLowerCase();
  return fetchSite === 'same-origin' || fetchSite === '';
}

export function readJsonBodySafe(req: http.IncomingMessage, maxBytes = 65536): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    let settled = false;

    const fail = (err: Error) => {
      if (settled) return;
      settled = true;
      reject(err);
    };

    req.on('data', (chunk) => {
      if (settled) return;
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      total += buf.byteLength;
      if (total > maxBytes) {
        req.pause();
        fail(new HttpBodyError(413, 'Request body too large.'));
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      if (settled) return;
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        settled = true;
        resolve({});
        return;
      }
      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch {
        fail(new HttpBodyError(400, 'Invalid JSON body.'));
        return;
      }
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        fail(new HttpBodyError(400, 'JSON body must be an object.'));
        return;
      }
      settled = true;
      resolve(parsed as Record<string, unknown>);
    });

    req.on('error', (err) => fail(err instanceof Error ? err : new Error('Request read error')));
  });
}

export function parseCookies(req: http.IncomingMessage): Record<string, string> {
  const raw = req.headers.cookie ?? '';
  const out: Record<string, string> = {};
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      try {
        out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
      } catch {
        // ignore invalid cookie encoding
      }
    }
  }
  return out;
}

export function setSessionCookie(token: string, clear = false): string {
  const secureAttr = config.isProd ? '; Secure' : '';
  if (clear) {
    return `habbo_retro_sid=; Path=/; Max-Age=0; HttpOnly; SameSite=Strict${secureAttr}`;
  }
  return `habbo_retro_sid=${token}; Path=/; Max-Age=86400; HttpOnly; SameSite=Strict${secureAttr}`;
}

const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const sessions = new Map<string, { userId: number; expiresAt: number }>();

export function createSession(userId: number): string {
  const sid = `${randomUUID()}.${randomBytes(12).toString('hex')}`;
  sessions.set(sid, { userId, expiresAt: Date.now() + SESSION_TTL_MS });
  return sid;
}

export function getSessionUserId(req: http.IncomingMessage): number | null {
  const sid = parseCookies(req)['habbo_retro_sid'];
  if (!sid) return null;
  const entry = sessions.get(sid);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    sessions.delete(sid);
    return null;
  }
  return entry.userId;
}

export function deleteSession(req: http.IncomingMessage): number | null {
  const sid = parseCookies(req)['habbo_retro_sid'];
  if (!sid) return null;
  const entry = sessions.get(sid);
  sessions.delete(sid);
  return entry?.userId ?? null;
}

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(bucket: string, req: http.IncomingMessage, maxHits = 20, windowMs = 60_000): boolean {
  const key = `${bucket}:${getClientIp(req)}`;
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  entry.count += 1;
  return entry.count <= maxHits;
}

setInterval(() => {
  const now = Date.now();
  for (const [k, v] of sessions.entries()) {
    if (now > v.expiresAt) sessions.delete(k);
  }
  for (const [k, v] of rateBuckets.entries()) {
    if (now > v.resetAt) rateBuckets.delete(k);
  }
}, 10 * 60_000).unref();
