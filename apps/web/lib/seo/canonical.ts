const DEFAULT_SITE_URL = 'http://localhost:3000';

export const SITE_NAME = 'MMT Education';
export const SITE_ALT_NAME = 'CampusGuide';
export const DEFAULT_OG_IMAGE_PATH = '/images/logo/mmt-logo.png';

export function getSiteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_APP_URL || DEFAULT_SITE_URL).trim();
  return raw.replace(/\/+$/, '');
}

/**
 * Resolves an internal path (including query string) to a stable canonical URL.
 */
export function toCanonicalUrl(path = '/'): string {
  const base = getSiteUrl();
  if (!path || path === '/') {
    return `${base}/`;
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalized}`;
}

/**
 * Resolves a local or external image asset URL to an absolute HTTPS/HTTP URL for Open Graph / JSON-LD.
 */
export function toAbsoluteMediaUrl(src?: string | null): string | undefined {
  if (!src) return undefined;
  const trimmed = src.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const base = getSiteUrl();
  const normalized = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${base}${normalized}`;
}
