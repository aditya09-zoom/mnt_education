import { z } from 'zod';

export const slugSchema = z
  .string()
  .min(2, 'Slug must be at least 2 characters')
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase alphanumeric with hyphens');

export const collegeBasicSchema = z.object({
  name: z.string().min(2, 'College name is required'),
  slug: slugSchema,
  code: z.string().optional().nullable(),
  logo_url: z.string().optional().nullable(),
  cover_image_url: z.string().optional().nullable(),
  college_type: z.enum(['PRIVATE', 'GOVERNMENT', 'DEEMED', 'AUTONOMOUS', 'PUBLIC_PRIVATE']),
  category: z.string().optional().nullable(),
  established_year: z.coerce.number().int().min(1800).max(2030).optional().nullable(),
  official_website: z.string().url('Invalid URL').optional().or(z.literal('')).nullable(),
  contact_email: z.string().email('Invalid email').optional().or(z.literal('')).nullable(),
  contact_phone: z.string().optional().nullable(),
  affiliated_university: z.string().optional().nullable(),
  accreditation: z.string().optional().nullable(),
  is_featured: z.boolean().optional().default(false),
  featured_rank: z.coerce.number().int().min(1).optional().nullable(),
  brochure_url: z.string().url('Invalid brochure URL').optional().or(z.literal('')).nullable(),
});

export const medicalDetailsSchema = z.object({
  medical_course_types: z.array(z.string()).optional().default([]),
  mbbs_intake: z.coerce.number().int().min(0).optional().nullable(),
  pg_seats: z.coerce.number().int().min(0).optional().nullable(),
  neet_requirement: z.string().optional().nullable(),
  counselling_authority: z.string().optional().nullable(),
  counselling_process: z.string().optional().nullable(),
  internship_details: z.string().optional().nullable(),
  attached_hospital: z.string().optional().nullable(),
  hospital_beds: z.coerce.number().int().min(0).optional().nullable(),
  clinical_facilities: z.string().optional().nullable(),
  medical_departments: z.array(z.string()).optional().default([]),
  recognized_by: z.string().optional().nullable(),
});

export const courseSchema = z.object({
  name: z.string().min(2, 'Course name is required'),
  slug: slugSchema,
  category_id: z.string().uuid().optional().nullable(),
  level: z.string().min(1, 'Course level is required'),
  stream: z.string().min(1, 'Stream is required'),
  degree: z.string().min(1, 'Degree is required'),
  duration: z.string().min(1, 'Duration is required'),
  eligibility: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  career_opportunities: z.string().optional().nullable(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'SCHEDULED', 'ARCHIVED']).default('DRAFT'),
});

export const examSchema = z.object({
  name: z.string().min(2, 'Exam name is required'),
  slug: slugSchema,
  logo_url: z.string().optional().nullable(),
  category: z.string().min(1, 'Category is required'),
  conducting_authority: z.string().optional().nullable(),
  exam_mode: z.string().optional().nullable(),
  eligibility: z.string().optional().nullable(),
  syllabus: z.string().optional().nullable(),
  exam_pattern: z.string().optional().nullable(),
  application_process: z.string().optional().nullable(),
  official_website: z.string().url('Invalid URL').optional().or(z.literal('')).nullable(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'SCHEDULED', 'ARCHIVED']).default('DRAFT'),
});

export const collegeReviewModerationSchema = z.object({
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED']),
  admin_response: z.string().optional().nullable(),
});

export const collegeScholarshipSchema = z.object({
  college_id: z.string().uuid('Valid college is required'),
  name: z.string().min(2, 'Scholarship name is required'),
  description: z.string().min(2, 'Description is required'),
  scholarship_type: z.enum(['MERIT', 'NEED_BASED', 'CATEGORY_BASED', 'OTHER']).default('MERIT'),
  amount: z.coerce.number().min(0).optional().nullable(),
  amount_type: z.enum(['FIXED', 'PERCENTAGE', 'VARIABLE']).default('FIXED'),
  eligibility_criteria: z.string().optional().nullable(),
  application_start_date: z.string().optional().nullable(),
  application_deadline: z.string().optional().nullable(),
  application_url: z.string().url('Invalid URL').optional().or(z.literal('')).nullable(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
});
