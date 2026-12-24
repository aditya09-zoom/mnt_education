export const MAX_LOGIN_ATTEMPTS = 5;
export const LOCKOUT_WINDOW_MS = 15 * 60 * 1000;
export const RATE_LIMIT_COOKIE_NAME = 'cg_admin_rl';

export interface RateLimitRecord {
  count: number;
  firstFailedAt: number;
  lockedUntil: number | null;
}

interface CookiePayload {
  key: string;
  count: number;
  firstFailedAt: number;
  lockedUntil: number | null;
}

declare global {
  var __cgAdminLoginRateLimit: Map<string, RateLimitRecord> | undefined;
}

function getStore(): Map<string, RateLimitRecord> {
  if (!globalThis.__cgAdminLoginRateLimit) {
    globalThis.__cgAdminLoginRateLimit = new Map<string, RateLimitRecord>();
  }
  return globalThis.__cgAdminLoginRateLimit;
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0]?.trim() || 'unknown';
  }
  return headers.get('x-real-ip')?.trim() || 'unknown';
}

export function buildRateLimitKey(ip: string, email: string): string {
  return `${ip.toLowerCase()}::${email.trim().toLowerCase()}`;
}

export function parseRateLimitCookie(
  rawCookie: string | undefined,
  expectedKey: string
): RateLimitRecord | null {
  if (!rawCookie) return null;
  try {
    const decoded = JSON.parse(
      Buffer.from(rawCookie, 'base64url').toString('utf8')
    ) as Partial<CookiePayload>;
    if (decoded.key !== expectedKey) return null;
    if (typeof decoded.count !== 'number' || typeof decoded.firstFailedAt !== 'number') {
      return null;
    }
    return {
      count: decoded.count,
      firstFailedAt: decoded.firstFailedAt,
      lockedUntil: typeof decoded.lockedUntil === 'number' ? decoded.lockedUntil : null,
    };
  } catch {
    return null;
  }
}

export function serializeRateLimitCookie(key: string, record: RateLimitRecord): string {
  const payload: CookiePayload = {
    key,
    count: record.count,
    firstFailedAt: record.firstFailedAt,
    lockedUntil: record.lockedUntil,
  };
  return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
}

function mergeActiveRecord(
  mem: RateLimitRecord | undefined,
  cookie: RateLimitRecord | null,
  now: number
): RateLimitRecord | null {
  const candidates = [mem, cookie].filter((r): r is RateLimitRecord => Boolean(r));
  let best: RateLimitRecord | null = null;
  for (const r of candidates) {
    const expiredWindow = now - r.firstFailedAt > LOCKOUT_WINDOW_MS;
    const lockExpired = r.lockedUntil !== null && now >= r.lockedUntil;
    if (expiredWindow || lockExpired) continue;
    if (!best || r.count > best.count) {
      best = r;
    }
  }
  return best;
}

export function checkLoginRateLimit(
  key: string,
  cookieValue?: string
): {
  allowed: boolean;
  attemptsUsed: number;
  remainingAttempts: number;
  retryAfterSeconds: number;
  lockedUntil: number | null;
} {
  const now = Date.now();
  const store = getStore();
  const memRecord = store.get(key);
  const cookieRecord = parseRateLimitCookie(cookieValue, key);
  const active = mergeActiveRecord(memRecord, cookieRecord, now);

  if (!active) {
    store.delete(key);
    return {
      allowed: true,
      attemptsUsed: 0,
      remainingAttempts: MAX_LOGIN_ATTEMPTS,
      retryAfterSeconds: 0,
      lockedUntil: null,
    };
  }

  if (active.lockedUntil && now < active.lockedUntil) {
    return {
      allowed: false,
      attemptsUsed: MAX_LOGIN_ATTEMPTS,
      remainingAttempts: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((active.lockedUntil - now) / 1000)),
      lockedUntil: active.lockedUntil,
    };
  }

  return {
    allowed: true,
    attemptsUsed: active.count,
    remainingAttempts: Math.max(0, MAX_LOGIN_ATTEMPTS - active.count),
    retryAfterSeconds: 0,
    lockedUntil: null,
  };
}

export function recordFailedLoginAttempt(
  key: string,
  cookieValue?: string
): {
  record: RateLimitRecord;
  locked: boolean;
  attemptsUsed: number;
  remainingAttempts: number;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const store = getStore();
  const existing = mergeActiveRecord(
    store.get(key),
    parseRateLimitCookie(cookieValue, key),
    now
  );

  const nextCount = Math.min(MAX_LOGIN_ATTEMPTS, (existing?.count ?? 0) + 1);
  const firstFailedAt = existing ? existing.firstFailedAt : now;
  const locked = nextCount >= MAX_LOGIN_ATTEMPTS;
  const lockedUntil = locked ? now + LOCKOUT_WINDOW_MS : null;

  const record: RateLimitRecord = {
    count: nextCount,
    firstFailedAt,
    lockedUntil,
  };
  store.set(key, record);

  return {
    record,
    locked,
    attemptsUsed: nextCount,
    remainingAttempts: Math.max(0, MAX_LOGIN_ATTEMPTS - nextCount),
    retryAfterSeconds: locked ? Math.ceil(LOCKOUT_WINDOW_MS / 1000) : 0,
  };
}

export function clearLoginRateLimit(key: string): void {
  getStore().delete(key);
}
