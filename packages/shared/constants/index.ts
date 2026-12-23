export const ADMIN_ROLES = [
  'SUPER_ADMIN',
  'CONTENT_MANAGER',
  'COUNSELLOR',
  'EDITOR',
  'VIEWER',
] as const;

export const PUBLICATION_STATUSES = [
  'DRAFT',
  'PUBLISHED',
  'SCHEDULED',
  'ARCHIVED',
] as const;

export const COLLEGE_TYPES = [
  'PRIVATE',
  'GOVERNMENT',
  'DEEMED',
  'AUTONOMOUS',
  'PUBLIC_PRIVATE',
] as const;

export const LEAD_STATUSES = [
  'NEW',
  'CONTACTED',
  'INTERESTED',
  'FOLLOW_UP_REQUIRED',
  'CONVERTED',
  'NOT_INTERESTED',
  'CLOSED',
] as const;

export const STORAGE_BUCKETS = [
  'college-logos',
  'college-images',
  'college-gallery',
  'blog-images',
  'exam-images',
  'website-assets',
] as const;

export const DELHI_NCR_CITIES = [
  'New Delhi',
  'Delhi',
  'Gurugram',
  'Noida',
  'Greater Noida',
  'Faridabad',
  'Ghaziabad',
  'Sonipat',
] as const;

export const REVIEW_STATUSES = ['PENDING', 'APPROVED', 'REJECTED'] as const;

export const SCHOLARSHIP_TYPES = [
  'MERIT',
  'NEED_BASED',
  'CATEGORY_BASED',
  'OTHER',
] as const;

export const SCHOLARSHIP_AMOUNT_TYPES = [
  'FIXED',
  'PERCENTAGE',
  'VARIABLE',
] as const;

export const STUDY_MODES = ['Regular', 'Online', 'Distance', 'Hybrid'] as const;
