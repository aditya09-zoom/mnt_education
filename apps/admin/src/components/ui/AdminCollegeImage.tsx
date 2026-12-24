'use client';

import React, { useEffect, useState } from 'react';
import { Building2, ImageOff } from 'lucide-react';
import { cn } from '@/utils/cn';

export function normalizeAdminImageSrc(raw?: string | null): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z]:\\/.test(trimmed) || trimmed.startsWith('/mnt/')) return null;
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('blob:')) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return trimmed.replace(/\\/g, '/');
  }
  return null;
}

export function AdminCollegeImage({
  src,
  alt,
  collegeName,
  variant = 'logo',
  className,
}: {
  src?: string | null;
  alt: string;
  collegeName?: string;
  variant?: 'logo' | 'campus' | 'gallery';
  className?: string;
}) {
  const resolvedSrc = normalizeAdminImageSrc(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [resolvedSrc]);

  const initials = (collegeName || alt || 'CG')
    .replace(/[^A-Za-z0-9 ]/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('') || 'CG';

  if (!resolvedSrc || failed) {
    if (variant === 'logo') {
      return (
        <div
          className={cn(
            'flex items-center justify-center rounded-lg border border-brand-border bg-brand-light-blue text-brand-blue font-bold text-xs shrink-0',
            className
          )}
          title={failed ? 'Image unavailable' : 'No logo uploaded'}
        >
          {collegeName ? initials : <Building2 className="h-4 w-4" />}
        </div>
      );
    }

    return (
      <div
        className={cn(
          'flex flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-brand-border bg-brand-bg/60 px-3 py-4 text-center text-xs text-brand-secondary',
          className
        )}
      >
        <ImageOff className="h-4 w-4 text-brand-secondary/70" />
        <span>{failed ? 'Campus image unavailable' : 'No campus image'}</span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolvedSrc}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn(
        'border border-brand-border bg-white',
        variant === 'logo' ? 'object-contain p-1 shrink-0' : 'object-cover',
        className
      )}
    />
  );
}
