'use client';

import React, { useEffect, useState } from 'react';

export type CollegeImageVariant = 'logo' | 'campus' | 'hero' | 'gallery';

function sanitizeClientSrc(raw?: string | null): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z]:\\/.test(trimmed) || trimmed.startsWith('/mnt/') || trimmed.startsWith('file://')) {
    return null;
  }
  if (trimmed.startsWith('/') || trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return null;
}

function extractCollegeInitials(name: string): string {
  const stopWords = new Set(['of', 'and', 'the', 'for', 'in', 'at', 'by']);
  const tokens = name
    .replace(/[^A-Za-z0-9 ]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((t) => t.length > 0 && !stopWords.has(t.toLowerCase()));

  if (tokens.length === 0) {
    return name.slice(0, 2).toUpperCase() || 'CG';
  }
  if (tokens.length === 1) {
    return tokens[0].slice(0, 2).toUpperCase();
  }
  return `${tokens[0][0]}${tokens[1][0]}`.toUpperCase();
}

export interface CollegeImageProps {
  src?: string | null;
  alt: string;
  collegeName: string;
  variant?: CollegeImageVariant;
  locationText?: string | null;
  fallbackLogoSrc?: string | null;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
}

export function CollegeImage({
  src,
  alt,
  collegeName,
  variant = 'campus',
  locationText,
  fallbackLogoSrc,
  priority = false,
  className = '',
  imgClassName = '',
}: CollegeImageProps) {
  const validSrc = sanitizeClientSrc(src);
  const validFallbackLogo = sanitizeClientSrc(fallbackLogoSrc);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [fallbackLogoFailed, setFallbackLogoFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    setLoaded(false);
  }, [validSrc]);

  useEffect(() => {
    setFallbackLogoFailed(false);
  }, [validFallbackLogo]);

  const initials = extractCollegeInitials(collegeName);

  // 1. Logo Variant (object-contain, crisp white container, institutional initials fallback)
  if (variant === 'logo') {
    if (!validSrc || failed) {
      return (
        <div
          aria-label={`${collegeName} placeholder emblem`}
          className={`grid shrink-0 place-items-center border border-slate-200 bg-mmt-tint font-extrabold text-mmt-green select-none ${className}`}
        >
          <span>{initials}</span>
        </div>
      );
    }

    return (
      <div
        className={`relative shrink-0 overflow-hidden border border-slate-200 bg-white ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={validSrc}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`h-full w-full object-contain ${imgClassName}`}
        />
      </div>
    );
  }

  // 2. Campus / Hero / Gallery Fallback when missing or failed to load
  if (!validSrc || failed) {
    if (variant === 'hero') {
      return (
        <div
          className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-mmt-neutral via-white to-mmt-tint/70 px-6 text-center ${className}`}
        >
          <div className="grid h-16 w-16 place-items-center rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
            {validFallbackLogo && !fallbackLogoFailed ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={validFallbackLogo}
                alt={`${collegeName} emblem`}
                onError={() => setFallbackLogoFailed(true)}
                className="h-full w-full object-contain"
              />
            ) : (
              <span className="text-sm font-extrabold text-mmt-green">{initials}</span>
            )}
          </div>
          <p className="mt-3 line-clamp-2 text-sm font-semibold text-mmt-green">
            {collegeName}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {locationText ? `${locationText} • ` : ''}
            Official Campus Profile
          </p>
        </div>
      );
    }

    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-mmt-neutral via-white to-mmt-tint/60 px-4 text-center ${className}`}
      >
        <div className="grid h-11 w-11 place-items-center rounded-xl border border-slate-200/90 bg-white shadow-xs">
          {validFallbackLogo && !fallbackLogoFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={validFallbackLogo}
              alt={`${collegeName} logo`}
              onError={() => setFallbackLogoFailed(true)}
              className="h-8 w-8 object-contain"
            />
          ) : (
            <span className="text-xs font-extrabold text-mmt-green">{initials}</span>
          )}
        </div>
        <p className="mt-2 line-clamp-1 max-w-[90%] text-xs font-semibold text-mmt-green/90">
          {collegeName}
        </p>
      </div>
    );
  }

  // 3. Valid Campus / Hero / Gallery Photograph (object-cover, smooth fade-in, zero CLS)
  return (
    <div className={`relative overflow-hidden bg-mmt-neutral ${className}`}>
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-slate-200/60"
        />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={validSrc}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover object-center transition-opacity duration-200 ${
          loaded ? 'opacity-100' : 'opacity-95'
        } ${imgClassName}`}
      />
    </div>
  );
}
