import type { CollegeType, StudyMode } from '@shared/types/database';

export interface CollegeLocationSummary {
  country: string;
  state: string;
  city: string;
  full_address: string | null;
  pin_code: string | null;
  latitude: number | null;
  longitude: number | null;
  google_maps_url: string | null;
}

export interface CollegeCourseSummary {
  id: string;
  course_id: string;
  name: string;
  slug: string;
  stream: string;
  level: string;
  degree: string;
  specialization: string | null;
  duration: string;
  eligibility: string | null;
  entrance_exam: string | null;
  total_seats: number | null;
  study_mode: StudyMode | null;
  program_group?: string | null;
  work_experience_required?: string | null;
  course_description?: string | null;
  application_url?: string | null;
  academic_year?: string | null;
  annual_fee: number | null;
  total_fee: number | null;
  currency: string;
  fee_notes: string | null;
}

export interface CollegeFeeSummary {
  id: string;
  college_course_id: string | null;
  annual_fee: number | null;
  total_fee: number | null;
  currency: string;
  fee_notes: string | null;
}

export interface CollegeAdmissionSummary {
  id: string;
  academic_year: string | null;
  notification_title: string | null;
  admission_process: string | null;
  eligibility_criteria: string | null;
  entrance_exams: string[];
  application_start_date: string | null;
  application_end_date: string | null;
  application_url: string | null;
  counselling_details: string | null;
  required_documents: string | null;
}

export interface CollegePlacementSummary {
  id: string;
  placement_year: number | null;
  average_package: number | null;
  median_package: number | null;
  highest_package: number | null;
  placement_percentage: number | null;
  top_recruiters: string[];
  placement_report_url: string | null;
}

export interface CollegeRankingSummary {
  id: string;
  agency: string;
  rank_position: string;
  ranking_year: number | null;
  accreditation: string | null;
  naac_grade: string | null;
  nirf_ranking: number | null;
}

export interface CollegeFacilitySummary {
  id: string;
  name: string;
  is_available: boolean;
  description: string | null;
}

export interface CollegeGalleryItem {
  id: string;
  image_url: string;
  title: string | null;
  caption: string | null;
  sort_order: number;
}

export interface CollegeReviewItem {
  id: string;
  rating: number;
  review_title: string;
  review_content: string;
  academic_year: string | null;
  admin_response: string | null;
  created_at: string;
  course_name: string | null;
}

export interface CollegeFaqSummary {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface CollegeRatingStats {
  average_rating: number | null;
  review_count: number;
}

export interface CollegeMedicalDetailsSummary {
  medical_course_types: string[];
  mbbs_intake: number | null;
  pg_seats: number | null;
  neet_requirement: string | null;
  counselling_authority: string | null;
  counselling_process: string | null;
  internship_details: string | null;
  attached_hospital: string | null;
  hospital_beds: number | null;
  clinical_facilities: string | null;
  medical_departments: string[];
  recognized_by: string | null;
}

export interface CollegeListItem {
  id: string;
  name: string;
  slug: string;
  code: string | null;
  logo_url: string | null;
  cover_image_url: string | null;
  college_type: CollegeType;
  category: string | null;
  established_year: number | null;
  official_website: string | null;
  affiliated_university: string | null;
  accreditation: string | null;
  is_featured: boolean;
  featured_rank: number | null;
  brochure_url: string | null;
  short_description: string | null;
  location: CollegeLocationSummary | null;
  courses: CollegeCourseSummary[];
  starting_annual_fee: number | null;
  highest_annual_fee: number | null;
  fee_currency: string;
  latest_placement: CollegePlacementSummary | null;
  latest_ranking: CollegeRankingSummary | null;
  rating: CollegeRatingStats;
  application_url: string | null;
}

export interface CollegeDetail extends CollegeListItem {
  contact_email: string | null;
  contact_phone: string | null;
  full_description: string | null;
  about_college: string | null;
  key_highlights: string | null;
  mission: string | null;
  vision: string | null;
  general_fees: CollegeFeeSummary[];
  admissions: CollegeAdmissionSummary[];
  placements: CollegePlacementSummary[];
  rankings: CollegeRankingSummary[];
  facilities: CollegeFacilitySummary[];
  gallery: CollegeGalleryItem[];
  reviews: CollegeReviewItem[];
  faqs: CollegeFaqSummary[];
  medical_details: CollegeMedicalDetailsSummary | null;
  seo: {
    meta_title: string | null;
    meta_description: string | null;
    focus_keyword: string | null;
    canonical_url: string | null;
    og_image_url: string | null;
    robots_index: boolean;
    robots_follow: boolean;
  } | null;
}

export interface FilterOptionCount {
  value: string;
  label: string;
  count: number;
  state?: string;
}

export interface CollegeFilterOptions {
  states: FilterOptionCount[];
  cities: FilterOptionCount[];
  collegeTypes: FilterOptionCount[];
  streams: FilterOptionCount[];
  courses: Array<{ id: string; slug: string; name: string; stream: string; degree: string; count: number }>;
  accreditations: FilterOptionCount[];
  studyModes: FilterOptionCount[];
  entranceExams: FilterOptionCount[];
  feeRanges: Array<{ value: string; label: string; min?: number; max?: number; count: number }>;
  placementFilters: Array<{ value: string; label: string; count: number }>;
  featuredCount: number;
}

export type CollegeSortOption =
  | 'featured'
  | 'name_asc'
  | 'name_desc'
  | 'fee_asc'
  | 'fee_desc'
  | 'package_desc'
  | 'established_asc';

export interface CollegeFilterParams {
  region?: 'delhi-ncr';
  q?: string;
  state?: string;
  city?: string;
  type?: string[];
  stream?: string;
  course?: string;
  mode?: string;
  exam?: string;
  specialization?: string;
  fee?: string;
  accreditation?: string;
  placement?: string;
  featured?: boolean;
  sort?: CollegeSortOption;
  page?: number;
  limit?: number;
}

export interface PaginatedCollegesResult {
  items: CollegeListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  error: string | null;
}
