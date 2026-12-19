import type { CollegeType } from '@shared/types/database';

const COLLEGE_TYPE_LABELS: Record<CollegeType, string> = {
  PRIVATE: 'Private',
  GOVERNMENT: 'Government',
  DEEMED: 'Deemed University',
  AUTONOMOUS: 'Autonomous',
  PUBLIC_PRIVATE: 'Public-Private',
};

export function formatCollegeType(type: CollegeType | string | null | undefined): string {
  if (!type) return '';
  return COLLEGE_TYPE_LABELS[type as CollegeType] ?? type.replace(/_/g, ' ');
}

export function formatFeeAmount(amount: number | null | undefined, currency = 'INR'): string | null {
  if (amount == null || !Number.isFinite(amount) || amount <= 0) return null;
  if (currency === 'INR') {
    if (amount >= 100000) {
      const lakhs = amount / 100000;
      const formatted = Number.isInteger(lakhs) ? lakhs.toFixed(0) : lakhs.toFixed(2).replace(/\.?0+$/, '');
      return `₹${formatted} Lakh`;
    }
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPackageINR(amount: number | null | undefined): string | null {
  if (amount == null || !Number.isFinite(amount) || amount <= 0) return null;
  if (amount >= 100000) {
    const lpa = amount / 100000;
    const formatted = Number.isInteger(lpa) ? lpa.toFixed(1) : lpa.toFixed(2).replace(/0$/, '');
    return `₹${formatted} LPA`;
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateReadable(dateStr: string | null | undefined): string | null {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function isValidHttpUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function stripHtml(html: string | null | undefined): string {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * Basic HTML sanitizer to safely render admin-authored rich text without script/event handlers.
 */
export function sanitizeRichHtml(html: string | null | undefined): string {
  if (!html) return '';
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '');
}
