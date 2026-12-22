const BLOCKED_AUTH_PATHS = new Set([
  '/login',
  '/signup',
  '/forgot-password',
  '/reset-password',
  '/auth/callback',
]);

/**
 * Sanitizes a redirect query parameter to prevent open-redirect vulnerabilities
 * and redirect loops. Only internal relative routes are permitted.
 */
export function sanitizeRedirectPath(
  raw: string | null | undefined,
  fallback = '/free-counselling'
): string {
  if (!raw || typeof raw !== 'string') return fallback;

  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return fallback;
  }

  if (/[\r\n]/.test(trimmed)) {
    return fallback;
  }

  try {
    const parsed = new URL(trimmed, 'http://localhost');
    if (parsed.origin !== 'http://localhost') return fallback;
    if (BLOCKED_AUTH_PATHS.has(parsed.pathname)) return fallback;
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}

export function buildLoginRedirectUrl(destination = '/free-counselling'): string {
  const safeDest = sanitizeRedirectPath(destination, '/free-counselling');
  return `/login?redirect=${encodeURIComponent(safeDest)}`;
}
