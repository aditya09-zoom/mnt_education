import fs from 'node:fs';
import path from 'node:path';

const ALLOWED_LOCAL_PREFIXES = ['/images/colleges/', '/colleges/'] as const;

function isValidRemoteImageUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return false;
    }
    return Boolean(parsed.hostname && parsed.hostname.includes('.'));
  } catch {
    return false;
  }
}

function verifyLocalPublicFile(rawPath: string): string | null {
  const cleanPath = rawPath.split('?')[0].split('#')[0].replace(/\\/g, '/');
  if (!ALLOWED_LOCAL_PREFIXES.some((prefix) => cleanPath.startsWith(prefix))) {
    return null;
  }
  if (cleanPath.includes('..')) {
    return null;
  }

  const relPath = cleanPath.replace(/^\/+/, '');
  const candidateInWeb = path.join(process.cwd(), 'public', relPath);
  const candidateFromRoot = path.join(process.cwd(), 'apps', 'web', 'public', relPath);

  if (fs.existsSync(candidateInWeb) || fs.existsSync(candidateFromRoot)) {
    return cleanPath;
  }
  return null;
}

/**
 * Unified server-side college asset resolver supporting:
 * 1. Verified local public assets (/images/colleges/..., /colleges/logos/...)
 * 2. Supabase Storage public URLs uploaded via the Admin Panel
 * 3. Valid HTTPS institutional image URLs
 * Rejects local filesystem paths (C:\..., /mnt/...) and missing local files.
 */
export function resolveCollegeAssetUrl(rawUrl: unknown): string | null {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // Reject OS filesystem paths
  if (/^[a-zA-Z]:\\/.test(trimmed) || trimmed.startsWith('/mnt/') || trimmed.startsWith('file://')) {
    return null;
  }

  if (trimmed.startsWith('/')) {
    return verifyLocalPublicFile(trimmed);
  }

  if (isValidRemoteImageUrl(trimmed)) {
    return trimmed;
  }

  return null;
}

export function resolveCollegeLogoUrl(rawLogo: unknown): string | null {
  return resolveCollegeAssetUrl(rawLogo);
}

export function resolveCollegeCampusUrl(rawCover: unknown): string | null {
  return resolveCollegeAssetUrl(rawCover);
}

export function resolveCollegeGalleryUrl(rawGalleryUrl: unknown): string | null {
  return resolveCollegeAssetUrl(rawGalleryUrl);
}
