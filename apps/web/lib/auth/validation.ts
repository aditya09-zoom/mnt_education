export const PASSWORD_MIN_LENGTH = 10;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_REGEX = /^[\p{L}\s.'-]+$/u;
const MOBILE_REGEX = /^[6-9]\d{9}$/;

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

export function getPasswordChecklist(password: string) {
  return {
    hasMinLength: password.length >= PASSWORD_MIN_LENGTH,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasDigit: /\d/.test(password),
    hasNoEdgeSpaces: password === password.trim(),
  };
}

export function validateFullName(raw: string): string | undefined {
  const clean = raw.trim();
  if (!clean) return 'Full name is required.';
  if (clean.length < 2) return 'Full name must be at least 2 characters.';
  if (clean.length > 80) return 'Full name must be 80 characters or fewer.';
  if (!NAME_REGEX.test(clean)) {
    return 'Full name can only contain letters, spaces, dots, hyphens, and apostrophes.';
  }
  return undefined;
}

export function validateEmail(raw: string): string | undefined {
  const clean = raw.trim();
  if (!clean) return 'Email address is required.';
  if (clean.length > 120) return 'Email address is too long.';
  if (!EMAIL_REGEX.test(clean)) return 'Please enter a valid email address.';
  return undefined;
}

export function validateIndianMobile(raw: string): string | undefined {
  const normalized = normalizeIndianPhone(raw);
  if (!raw.trim()) return 'Mobile number is required.';
  if (!MOBILE_REGEX.test(normalized)) {
    return 'Enter a valid 10-digit Indian mobile number (starting with 6–9).';
  }
  return undefined;
}

export function validatePassword(password: string): string | undefined {
  if (!password) return 'Password is required.';
  const checks = getPasswordChecklist(password);
  if (!checks.hasNoEdgeSpaces) {
    return 'Password cannot start or end with spaces.';
  }
  const missing: string[] = [];
  if (!checks.hasMinLength) missing.push(`at least ${PASSWORD_MIN_LENGTH} characters`);
  if (!checks.hasUppercase) missing.push('1 capital letter (A–Z)');
  if (!checks.hasLowercase) missing.push('1 lowercase letter (a–z)');
  if (!checks.hasDigit) missing.push('1 number (0–9)');
  if (missing.length > 0) {
    return `Password must include ${missing.join(', ')}.`;
  }
  return undefined;
}

export function validateConfirmPassword(
  password: string,
  confirmPassword: string
): string | undefined {
  if (!confirmPassword) return 'Please confirm your password.';
  if (confirmPassword !== password) return 'Passwords do not match.';
  return undefined;
}
