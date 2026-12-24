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

export const COLLEGE_CATEGORIES = [
  'Engineering',
  'Medical',
  'Law',
  'Management',
  'Other',
] as const;

export type CollegeCategoryOption = (typeof COLLEGE_CATEGORIES)[number];

export const MEDICAL_COURSE_TYPES = [
  'MBBS',
  'MD',
  'MS',
  'BDS',
  'MDS',
  'DM',
  'M.Ch',
  'BAMS',
  'BHMS',
  'B.Sc Nursing',
] as const;

export const NEET_EXAMS = [
  'NEET UG',
  'NEET PG',
  'NEET SS',
  'INI-CET',
] as const;

export const MANAGEMENT_COURSE_GROUPS = [
  'MBA',
  'BBA',
  'Executive MBA',
] as const;

export type ManagementCourseGroup = (typeof MANAGEMENT_COURSE_GROUPS)[number];

export const MANAGEMENT_ENTRANCE_EXAMS = [
  'CAT',
  'XAT',
  'GMAT',
  'NMAT',
  'SNAP',
  'MAT',
  'CMAT',
  'ATMA',
  'CUET UG',
  'CUET PG',
  'IPMAT',
  'NPAT',
  'SET',
] as const;

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
] as const;
