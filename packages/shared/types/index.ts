export type PublicationStatus = 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED';

export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'NEEDS_REVIEW' | 'REJECTED';

export type CollegeType =
  | 'PRIVATE'
  | 'GOVERNMENT'
  | 'DEEMED'
  | 'AUTONOMOUS'
  | 'PUBLIC_PRIVATE';

export type LeadStatus =
  | 'NEW'
  | 'CONTACTED'
  | 'INTERESTED'
  | 'FOLLOW_UP_REQUIRED'
  | 'CONVERTED'
  | 'NOT_INTERESTED'
  | 'CLOSED';

export type AccountStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

export type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type ScholarshipType = 'MERIT' | 'NEED_BASED' | 'CATEGORY_BASED' | 'OTHER';

export type ScholarshipAmountType = 'FIXED' | 'PERCENTAGE' | 'VARIABLE';

export type StudyMode = 'Regular' | 'Online' | 'Distance' | 'Hybrid';

export type AdminRoleSlug =
  | 'SUPER_ADMIN'
  | 'CONTENT_MANAGER'
  | 'COUNSELLOR'
  | 'EDITOR'
  | 'VIEWER';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  meta?: PaginationMeta;
}

