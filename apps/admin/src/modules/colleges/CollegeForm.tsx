'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Save,
  Send,
  Eye,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  X,
} from 'lucide-react';
import { FormSection, FormField } from '@/components/ui/FormSection';
import { RichTextEditor } from '@/components/ui/RichTextEditor';
import { ImageUploader } from '@/components/ui/ImageUploader';
import { useToast } from '@/components/ui/ToastNotification';
import { slugify } from '@shared/utils';
import {
  COLLEGE_CATEGORIES,
  COLLEGE_TYPES,
  DELHI_NCR_CITIES,
  INDIAN_STATES,
  MANAGEMENT_COURSE_GROUPS,
  MEDICAL_COURSE_TYPES,
  PUBLICATION_STATUSES,
  STUDY_MODES,
} from '@shared/constants';
import { cn } from '@/utils/cn';

const FACILITY_OPTIONS = [
  'Library',
  'Hostel',
  'Laboratory',
  'Sports',
  'Cafeteria',
  'Transportation',
  'Medical Facilities',
  'Wi-Fi',
];

const MEDICAL_FACILITY_OPTIONS = [
  ...FACILITY_OPTIONS,
  'Attached Teaching Hospital',
  'ICU & Trauma Centre',
  '24x7 Emergency Services',
  'Clinical Skills Lab',
  'Central Diagnostic Laboratory',
  'Blood Bank',
];

interface CourseOption {
  id: string;
  name: string;
  slug?: string;
  stream?: string;
  degree: string;
  duration: string;
}

export interface CollegeCourseItem {
  id?: string;
  course_id: string;
  degree: string;
  specialization: string;
  duration: string;
  eligibility: string;
  entrance_exam: string;
  total_seats: string;
  study_mode: string;
  program_group: string;
  work_experience_required: string;
  course_description: string;
  application_url: string;
  academic_year: string;
}

export interface CollegeFeeItem {
  id?: string;
  college_course_id: string;
  course_index?: number;
  annual_fee: string;
  total_fee: string;
  currency: string;
  fee_notes: string;
  academic_year: string;
}

export interface CollegeAdmissionItem {
  id?: string;
  academic_year: string;
  notification_title: string;
  admission_process: string;
  eligibility_criteria: string;
  entrance_exams: string;
  application_start_date: string;
  application_end_date: string;
  application_url: string;
  counselling_details: string;
  required_documents: string;
  status: string;
}

export interface CollegePlacementItem {
  id?: string;
  placement_year: string;
  average_package: string;
  median_package: string;
  highest_package: string;
  placement_percentage: string;
  top_recruiters: string;
  placement_report_url: string;
}

export interface CollegeRankingItem {
  id?: string;
  agency: string;
  rank_position: string;
  ranking_year: string;
  accreditation: string;
  naac_grade: string;
  nirf_ranking: string;
}

export interface GalleryItem {
  id?: string;
  image_url: string;
  title: string;
  caption: string;
  sort_order: string;
}

export interface CollegeFormInitialData {
  id?: string;
  basic: {
    name: string;
    slug: string;
    code: string;
    logo_url: string;
    cover_image_url: string;
    college_type: string;
    category: string;
    established_year: string;
    official_website: string;
    contact_email: string;
    contact_phone: string;
    affiliated_university: string;
    accreditation: string;
    is_featured: boolean;
    featured_rank: string;
    brochure_url: string;
  };
  location: {
    country: string;
    state: string;
    city: string;
    full_address: string;
    pin_code: string;
    latitude: string;
    longitude: string;
    google_maps_url: string;
  };
  overview: {
    short_description: string;
    full_description: string;
    about_college: string;
    key_highlights: string;
    mission: string;
    vision: string;
  };
  courses: CollegeCourseItem[];
  fees: CollegeFeeItem[];
  admissions: CollegeAdmissionItem[];
  placements: CollegePlacementItem[];
  rankings: CollegeRankingItem[];
  facilities: string[];
  gallery: GalleryItem[];
  seo: {
    meta_title: string;
    meta_description: string;
    focus_keyword: string;
    canonical_url: string;
    og_image_url: string;
    seo_slug: string;
  };
  medical_details: {
    medical_course_types: string[];
    mbbs_intake: string;
    pg_seats: string;
    neet_requirement: string;
    counselling_authority: string;
    counselling_process: string;
    internship_details: string;
    attached_hospital: string;
    hospital_beds: string;
    clinical_facilities: string;
    medical_departments: string;
    recognized_by: string;
  };
  verification: {
    information_source: string;
    source_url: string;
    last_verified_at: string;
    verification_status: string;
    internal_notes: string;
  };
  status: string;
}

const EMPTY_COURSE: CollegeCourseItem = {
  course_id: '',
  degree: '',
  specialization: '',
  duration: '',
  eligibility: '',
  entrance_exam: '',
  total_seats: '',
  study_mode: '',
  program_group: '',
  work_experience_required: '',
  course_description: '',
  application_url: '',
  academic_year: '2026-27',
};

const EMPTY_FEE: CollegeFeeItem = {
  college_course_id: '',
  annual_fee: '',
  total_fee: '',
  currency: 'INR',
  fee_notes: '',
  academic_year: '2026-27',
};

const EMPTY_ADMISSION: CollegeAdmissionItem = {
  academic_year: '2026-27',
  notification_title: '',
  admission_process: '',
  eligibility_criteria: '',
  entrance_exams: '',
  application_start_date: '',
  application_end_date: '',
  application_url: '',
  counselling_details: '',
  required_documents: '',
  status: 'DRAFT',
};

const EMPTY_PLACEMENT: CollegePlacementItem = {
  placement_year: '',
  average_package: '',
  median_package: '',
  highest_package: '',
  placement_percentage: '',
  top_recruiters: '',
  placement_report_url: '',
};

const EMPTY_RANKING: CollegeRankingItem = {
  agency: 'NIRF',
  rank_position: '',
  ranking_year: '',
  accreditation: '',
  naac_grade: '',
  nirf_ranking: '',
};

const DEFAULT_DATA: CollegeFormInitialData = {
  basic: {
    name: '',
    slug: '',
    code: '',
    logo_url: '',
    cover_image_url: '',
    college_type: 'PRIVATE',
    category: 'Engineering',
    established_year: '',
    official_website: '',
    contact_email: '',
    contact_phone: '',
    affiliated_university: '',
    accreditation: '',
    is_featured: false,
    featured_rank: '',
    brochure_url: '',
  },
  location: {
    country: 'India',
    state: 'Delhi',
    city: 'New Delhi',
    full_address: '',
    pin_code: '',
    latitude: '',
    longitude: '',
    google_maps_url: '',
  },
  overview: {
    short_description: '',
    full_description: '',
    about_college: '',
    key_highlights: '',
    mission: '',
    vision: '',
  },
  courses: [],
  fees: [],
  admissions: [],
  placements: [],
  rankings: [],
  facilities: [],
  gallery: [],
  seo: {
    meta_title: '',
    meta_description: '',
    focus_keyword: '',
    canonical_url: '',
    og_image_url: '',
    seo_slug: '',
  },
  medical_details: {
    medical_course_types: [],
    mbbs_intake: '',
    pg_seats: '',
    neet_requirement: '',
    counselling_authority: '',
    counselling_process: '',
    internship_details: '',
    attached_hospital: '',
    hospital_beds: '',
    clinical_facilities: '',
    medical_departments: '',
    recognized_by: '',
  },
  verification: {
    information_source: '',
    source_url: '',
    last_verified_at: '',
    verification_status: 'PENDING',
    internal_notes: '',
  },
  status: 'DRAFT',
};

const inputClass =
  'w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-navy placeholder:text-brand-secondary focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15';

function updateListItem<T>(list: T[], idx: number, patch: Partial<T>): T[] {
  return list.map((item, i) => (i === idx ? { ...item, ...patch } : item));
}

export function CollegeForm({
  initialData,
  mode = 'create',
}: {
  initialData?: Partial<CollegeFormInitialData>;
  mode?: 'create' | 'edit';
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [courseOptions, setCourseOptions] = useState<CourseOption[]>([]);
  const [slugEdited, setSlugEdited] = useState(Boolean(initialData?.basic?.slug));

  const [form, setForm] = useState<CollegeFormInitialData>(() => ({
    ...DEFAULT_DATA,
    ...initialData,
    basic: { ...DEFAULT_DATA.basic, ...initialData?.basic },
    location: { ...DEFAULT_DATA.location, ...initialData?.location },
    overview: { ...DEFAULT_DATA.overview, ...initialData?.overview },
    medical_details: { ...DEFAULT_DATA.medical_details, ...initialData?.medical_details },
    seo: { ...DEFAULT_DATA.seo, ...initialData?.seo },
    verification: { ...DEFAULT_DATA.verification, ...initialData?.verification },
    courses: initialData?.courses ?? [],
    fees: initialData?.fees ?? [],
    admissions: initialData?.admissions ?? [],
    placements: initialData?.placements ?? [],
    rankings: initialData?.rankings ?? [],
    facilities: initialData?.facilities ?? [],
    gallery: initialData?.gallery ?? [],
  }));

  useEffect(() => {
    fetch('/api/courses?limit=100')
      .then((r) => r.json())
      .then((res) => {
        if (res.success && Array.isArray(res.data)) {
          setCourseOptions(res.data);
        }
      })
      .catch(() => {});
  }, []);

  const updateBasic = (key: keyof CollegeFormInitialData['basic'], val: string) => {
    if (submitError) setSubmitError(null);
    setForm((prev) => {
      const nextBasic = { ...prev.basic, [key]: val };
      if (key === 'name' && !slugEdited) {
        nextBasic.slug = slugify(val);
      }
      return { ...prev, basic: nextBasic };
    });
  };

  const handleSubmit = async (targetStatus?: 'DRAFT' | 'PUBLISHED') => {
    setSubmitError(null);
    if (!form.basic.category.trim()) {
      setStep(0);
      setSubmitError('Please select a College Type (Category) first.');
      toast({
        title: 'Validation error',
        description: 'Please select a College Type (Category) first.',
        variant: 'error',
      });
      return;
    }

    if (!form.basic.name.trim() || !form.basic.slug.trim()) {
      setStep(0);
      setSubmitError('College Name and Slug are required.');
      toast({
        title: 'Validation error',
        description: 'College Name and Slug are required.',
        variant: 'error',
      });
      return;
    }

    const finalStatus = targetStatus ?? form.status;
    setSaving(true);
    try {
      const payload = {
        ...form,
        basic: {
          ...form.basic,
          established_year: form.basic.established_year
            ? Number(form.basic.established_year)
            : null,
          featured_rank:
            form.basic.is_featured && form.basic.featured_rank
              ? Number(form.basic.featured_rank)
              : null,
          brochure_url: form.basic.brochure_url || null,
        },
        admissions: form.admissions.map((a) => ({
          ...a,
          entrance_exams: a.entrance_exams
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        })),
        placements: form.placements.map((p) => ({
          ...p,
          top_recruiters: p.top_recruiters
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        })),
        medical_details: {
          ...form.medical_details,
          mbbs_intake: form.medical_details.mbbs_intake
            ? Number(form.medical_details.mbbs_intake)
            : null,
          pg_seats: form.medical_details.pg_seats
            ? Number(form.medical_details.pg_seats)
            : null,
          hospital_beds: form.medical_details.hospital_beds
            ? Number(form.medical_details.hospital_beds)
            : null,
          medical_departments: form.medical_details.medical_departments
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        },
        gallery: form.gallery.map((g, idx) => ({
          ...g,
          sort_order: g.sort_order !== '' ? Number(g.sort_order) : idx,
        })),
        status: finalStatus,
      };

      const endpoint =
        mode === 'edit' && form.id
          ? `/api/colleges/${form.id}`
          : '/api/colleges';
      const method = mode === 'edit' && form.id ? 'PATCH' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to save college');
      }

      toast({
        title:
          finalStatus === 'PUBLISHED'
            ? 'College published successfully'
            : 'College saved successfully',
        variant: 'success',
      });
      router.push('/admin/colleges');
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save college';
      setSubmitError(msg);
      if (msg.toLowerCase().includes('already') || msg.toLowerCase().includes('slug') || msg.toLowerCase().includes('college')) {
        setStep(0);
      }
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      toast({
        title: 'Save failed',
        description: msg,
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const isMedical = form.basic.category.trim().toLowerCase().includes('medical');
  const isManagement = form.basic.category.trim().toLowerCase().includes('management');
  const addManagementProgram = (group: 'MBA' | 'BBA' | 'Executive MBA') => {
    const slugMatch =
      group === 'Executive MBA' ? 'executive-mba' : group === 'BBA' ? 'bba' : 'mba-pgdm';
    const matched =
      courseOptions.find((c) => c.slug === slugMatch) ||
      courseOptions.find((c) => c.name.toLowerCase().includes(group.toLowerCase()));
    setForm((prev) => ({
      ...prev,
      courses: [
        ...prev.courses,
        {
          ...EMPTY_COURSE,
          course_id: matched?.id ?? '',
          degree: matched?.degree || (group === 'MBA' ? 'MBA / PGDM' : group),
          duration: matched?.duration || (group === 'BBA' ? '3 Years' : group === 'Executive MBA' ? '15–24 Months' : '2 Years'),
          study_mode: 'Regular',
          program_group: group,
        },
      ],
    }));
  };
  const stepLabels = [
    'Basic Info',
    'Location',
    'Overview',
    'Courses & Fees',
    'Admission',
    isMedical ? 'Medical & Hospital' : 'Placements',
    'Rankings',
    'Facilities',
    'Gallery',
    'SEO',
    'Verification',
  ] as const;

  const isLegacyCategory =
    Boolean(form.basic.category) &&
    !COLLEGE_CATEGORIES.some((cat) => cat === form.basic.category);

  const facilityChoices = isMedical ? MEDICAL_FACILITY_OPTIONS : FACILITY_OPTIONS;

  return (
    <div className="space-y-6">
      {submitError && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
        >
          {submitError}
        </div>
      )}

      {/* Step Navigation Pills */}
      <div className="rounded-xl border border-brand-border bg-white p-3 shadow-card overflow-x-auto">
        <div className="flex items-center gap-1.5 min-w-max">
          {stepLabels.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
                step === idx
                  ? 'bg-brand-blue text-white'
                  : 'text-brand-secondary hover:bg-brand-bg hover:text-brand-navy'
              )}
            >
              {idx + 1}. {label}
            </button>
          ))}
        </div>
      </div>

      {/* Step 1: Basic Information */}
      {step === 0 && (
        <FormSection title="Step 1: Basic Information" description="Select the college category first, then enter core identity, branding, and contact details.">
          <div className="mb-4 rounded-xl border border-brand-blue/25 bg-brand-light-blue/35 p-4">
            <FormField
              label="Select College Type (Category)"
              required
              hint={
                isMedical
                  ? 'Selecting Medical unlocks MBBS/MD/MS, NEET eligibility, Counselling Authority, Attached Hospital & Clinical Facility fields.'
                  : isManagement
                    ? 'Management unlocks MBA, BBA, and Executive MBA multi-program fields in Step 4 (Courses & Fees) under a single college profile.'
                    : 'Choose the primary category to load category-relevant fields across subsequent steps.'
              }
            >
              <select
                value={form.basic.category}
                onChange={(e) => updateBasic('category', e.target.value)}
                className={inputClass}
              >
                <option value="">Select College Type...</option>
                {COLLEGE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                {isLegacyCategory && (
                  <option value={form.basic.category}>{form.basic.category}</option>
                )}
              </select>
            </FormField>
            {isManagement && (
              <p className="mt-2 text-xs text-brand-navy">
                You can attach multiple programs (<strong>MBA</strong>, <strong>BBA</strong>, and{' '}
                <strong>Executive MBA</strong>) with distinct durations, fees, exams, and executive work-experience rules under this single college record in Step 4.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="College Name" required>
              <input
                type="text"
                value={form.basic.name}
                onChange={(e) => updateBasic('name', e.target.value)}
                placeholder={
                  isMedical
                    ? "e.g., King George's Medical University"
                    : 'e.g., Delhi Technological University'
                }
                className={cn(
                  inputClass,
                  submitError && submitError.toLowerCase().includes('already') && 'border-red-400 focus:border-red-500'
                )}
              />
            </FormField>
            <FormField label="Slug" required hint="Used in public URL: /colleges/<slug>">
              <input
                type="text"
                value={form.basic.slug}
                onChange={(e) => {
                  setSlugEdited(true);
                  updateBasic('slug', slugify(e.target.value));
                }}
                placeholder={
                  isMedical
                    ? 'kgmu-lucknow'
                    : 'delhi-technological-university'
                }
                className={cn(
                  inputClass,
                  submitError && submitError.toLowerCase().includes('slug') && 'border-red-400 focus:border-red-500'
                )}
              />
            </FormField>
            <FormField label="Ownership Type" required>
              <select
                value={form.basic.college_type}
                onChange={(e) => updateBasic('college_type', e.target.value)}
                className={inputClass}
              >
                {COLLEGE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Publication Status">
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className={inputClass}
              >
                {PUBLICATION_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Establishment Year">
              <input
                type="number"
                value={form.basic.established_year}
                onChange={(e) => updateBasic('established_year', e.target.value)}
                placeholder="1941"
                className={inputClass}
              />
            </FormField>
            <FormField label="College Code">
              <input
                type="text"
                value={form.basic.code}
                onChange={(e) => updateBasic('code', e.target.value)}
                placeholder="DTU-01"
                className={inputClass}
              />
            </FormField>
            <FormField label="Official Website">
              <input
                type="url"
                value={form.basic.official_website}
                onChange={(e) => updateBasic('official_website', e.target.value)}
                placeholder="https://www.dtu.ac.in"
                className={inputClass}
              />
            </FormField>
            <FormField label="Contact Email">
              <input
                type="email"
                value={form.basic.contact_email}
                onChange={(e) => updateBasic('contact_email', e.target.value)}
                placeholder="admissions@college.edu"
                className={inputClass}
              />
            </FormField>
            <FormField label="Contact Number">
              <input
                type="text"
                value={form.basic.contact_phone}
                onChange={(e) => updateBasic('contact_phone', e.target.value)}
                placeholder="+91-11-27871018"
                className={inputClass}
              />
            </FormField>
            <FormField label="Affiliated University">
              <input
                type="text"
                value={form.basic.affiliated_university}
                onChange={(e) => updateBasic('affiliated_university', e.target.value)}
                placeholder="State / Central University"
                className={inputClass}
              />
            </FormField>
            <FormField label="Accreditation">
              <input
                type="text"
                value={form.basic.accreditation}
                onChange={(e) => updateBasic('accreditation', e.target.value)}
                placeholder="UGC, AICTE, NAAC A+"
                className={inputClass}
              />
            </FormField>
            <FormField label="Brochure URL" hint="Direct link to official college brochure PDF">
              <input
                type="url"
                value={form.basic.brochure_url}
                onChange={(e) => updateBasic('brochure_url', e.target.value)}
                placeholder="https://www.dtu.ac.in/brochure.pdf"
                className={inputClass}
              />
            </FormField>
            <FormField label="Featured Discovery">
              <label className="flex items-center gap-2.5 rounded-lg border border-brand-border bg-brand-bg/30 px-3 py-2 text-sm text-brand-navy cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.basic.is_featured}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      basic: { ...prev.basic, is_featured: e.target.checked },
                    }))
                  }
                  className="h-4 w-4 rounded border-brand-border text-brand-blue focus:ring-brand-blue"
                />
                <span>Mark as Featured on Homepage</span>
              </label>
            </FormField>
            {form.basic.is_featured && (
              <FormField label="Featured Priority Rank" hint="Lower number appears first (e.g., 1, 2, 3)">
                <input
                  type="number"
                  min={1}
                  value={form.basic.featured_rank}
                  onChange={(e) => updateBasic('featured_rank', e.target.value)}
                  placeholder="1"
                  className={inputClass}
                />
              </FormField>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <FormField
              label="College Logo"
              hint="Square emblem or institutional logo shown in clean white badge container."
            >
              <ImageUploader
                value={form.basic.logo_url}
                onChange={(url) => updateBasic('logo_url', url)}
                bucket="college-logos"
                folder="logos"
                label="Upload College Logo"
                previewVariant="logo"
              />
            </FormField>
            <FormField
              label="College Campus / Hero Image"
              hint="Landscape campus photograph (16:10 or 4:3, min 1200px wide) shown in the college detail hero."
            >
              <ImageUploader
                value={form.basic.cover_image_url}
                onChange={(url) => updateBasic('cover_image_url', url)}
                bucket="college-images"
                folder="covers"
                label="Upload Campus / Hero Image"
                previewVariant="landscape"
              />
            </FormField>
          </div>
        </FormSection>
      )}

      {/* Step 2: Location */}
      {step === 1 && (
        <FormSection title="Step 2: Location" description="Address and geolocation details for Delhi NCR & India.">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField label="Country">
              <input
                type="text"
                value={form.location.country}
                onChange={(e) => setForm({ ...form, location: { ...form.location, country: e.target.value } })}
                className={inputClass}
              />
            </FormField>
            <FormField label="State" required>
              <input
                type="text"
                list="indian-states-list"
                value={form.location.state}
                onChange={(e) => setForm({ ...form, location: { ...form.location, state: e.target.value } })}
                placeholder="Maharashtra / Delhi / Karnataka / Uttar Pradesh"
                className={inputClass}
              />
              <datalist id="indian-states-list">
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </FormField>
            <FormField label="City" required>
              <input
                type="text"
                list="delhi-ncr-cities"
                value={form.location.city}
                onChange={(e) => setForm({ ...form, location: { ...form.location, city: e.target.value } })}
                placeholder="New Delhi"
                className={inputClass}
              />
              <datalist id="delhi-ncr-cities">
                {DELHI_NCR_CITIES.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </FormField>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Full Address">
              <input
                type="text"
                value={form.location.full_address}
                onChange={(e) => setForm({ ...form, location: { ...form.location, full_address: e.target.value } })}
                className={inputClass}
              />
            </FormField>
            <FormField label="PIN Code">
              <input
                type="text"
                value={form.location.pin_code}
                onChange={(e) => setForm({ ...form, location: { ...form.location, pin_code: e.target.value } })}
                className={inputClass}
              />
            </FormField>
            <FormField label="Latitude">
              <input
                type="text"
                value={form.location.latitude}
                onChange={(e) => setForm({ ...form, location: { ...form.location, latitude: e.target.value } })}
                className={inputClass}
              />
            </FormField>
            <FormField label="Longitude">
              <input
                type="text"
                value={form.location.longitude}
                onChange={(e) => setForm({ ...form, location: { ...form.location, longitude: e.target.value } })}
                className={inputClass}
              />
            </FormField>
            <FormField label="Google Maps URL">
              <input
                type="url"
                value={form.location.google_maps_url}
                onChange={(e) => setForm({ ...form, location: { ...form.location, google_maps_url: e.target.value } })}
                className={inputClass}
              />
            </FormField>
          </div>
        </FormSection>
      )}

      {/* Step 3: Overview */}
      {step === 2 && (
        <FormSection title="Step 3: College Overview" description="Rich editorial descriptions displayed on the public college profile.">
          <FormField label="Short Description">
            <textarea
              rows={2}
              value={form.overview.short_description}
              onChange={(e) => setForm({ ...form, overview: { ...form.overview, short_description: e.target.value } })}
              className={inputClass}
            />
          </FormField>
          <FormField label="About College">
            <RichTextEditor
              value={form.overview.about_college}
              onChange={(val) => setForm({ ...form, overview: { ...form.overview, about_college: val } })}
            />
          </FormField>
          <FormField label="Full Description">
            <RichTextEditor
              value={form.overview.full_description}
              onChange={(val) => setForm({ ...form, overview: { ...form.overview, full_description: val } })}
            />
          </FormField>
          <FormField label="Key Highlights">
            <RichTextEditor
              rows={4}
              value={form.overview.key_highlights}
              onChange={(val) => setForm({ ...form, overview: { ...form.overview, key_highlights: val } })}
            />
          </FormField>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Mission">
              <textarea
                rows={3}
                value={form.overview.mission}
                onChange={(e) => setForm({ ...form, overview: { ...form.overview, mission: e.target.value } })}
                className={inputClass}
              />
            </FormField>
            <FormField label="Vision">
              <textarea
                rows={3}
                value={form.overview.vision}
                onChange={(e) => setForm({ ...form, overview: { ...form.overview, vision: e.target.value } })}
                className={inputClass}
              />
            </FormField>
          </div>
        </FormSection>
      )}

      {/* Step 4: Courses & Fees */}
      {step === 3 && (
        <FormSection title="Step 4: Courses & Fees" description="Manage course offerings and multiple fee records for this college.">
          <div className="space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-brand-navy">Courses Offered</h4>
                {isManagement && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-brand-secondary">Quick add:</span>
                    {MANAGEMENT_COURSE_GROUPS.map((grp) => (
                      <button
                        key={grp}
                        type="button"
                        onClick={() => addManagementProgram(grp)}
                        className="inline-flex items-center gap-1 rounded-lg border border-brand-blue/35 bg-brand-light-blue/50 px-2.5 py-1 text-xs font-semibold text-brand-blue hover:bg-brand-light-blue"
                      >
                        <Plus className="h-3.5 w-3.5" /> {grp}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {form.courses.map((item, idx) => {
                const selectedOpt = courseOptions.find((c) => c.id === item.course_id);
                const isExecMba =
                  item.program_group === 'Executive MBA' ||
                  selectedOpt?.slug === 'executive-mba' ||
                  item.degree.toLowerCase().includes('executive');
                const isMgmtCourse =
                  isManagement ||
                  selectedOpt?.stream?.toLowerCase() === 'management' ||
                  Boolean(item.program_group);

                return (
                <div key={item.id || idx} className="rounded-xl border border-brand-border bg-brand-bg/40 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-brand-navy">
                      Course #{idx + 1}
                      {item.program_group ? ` • ${item.program_group}` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          courses: prev.courses.filter((_, i) => i !== idx),
                        }))
                      }
                      className="inline-flex items-center gap-1 text-xs text-brand-danger hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <FormField label="Course">
                      <select
                        value={item.course_id}
                        onChange={(e) => {
                          const selected = courseOptions.find((c) => c.id === e.target.value);
                          const inferredGroup =
                            selected?.slug === 'executive-mba'
                              ? 'Executive MBA'
                              : selected?.slug === 'bba'
                                ? 'BBA'
                                : selected?.slug === 'mba-pgdm'
                                  ? 'MBA'
                                  : item.program_group;
                          setForm((prev) => ({
                            ...prev,
                            courses: updateListItem(prev.courses, idx, {
                              course_id: e.target.value,
                              degree: selected?.degree || item.degree,
                              duration: selected?.duration || item.duration,
                              program_group: inferredGroup,
                            }),
                          }));
                        }}
                        className={inputClass}
                      >
                        <option value="">Select course...</option>
                        {courseOptions.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.degree})
                          </option>
                        ))}
                      </select>
                    </FormField>
                    {isMgmtCourse && (
                      <FormField label="Management Program Type">
                        <select
                          value={item.program_group}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              courses: updateListItem(prev.courses, idx, { program_group: e.target.value }),
                            }))
                          }
                          className={inputClass}
                        >
                          <option value="">Auto / Standard</option>
                          {MANAGEMENT_COURSE_GROUPS.map((grp) => (
                            <option key={grp} value={grp}>
                              {grp}
                            </option>
                          ))}
                        </select>
                      </FormField>
                    )}
                    <FormField label="Degree">
                      <input
                        type="text"
                        value={item.degree}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            courses: updateListItem(prev.courses, idx, { degree: e.target.value }),
                          }))
                        }
                        placeholder={isMedical ? 'MBBS / MD / MS' : 'B.Tech / MBA'}
                        className={inputClass}
                      />
                    </FormField>
                    <FormField label="Specialization">
                      <input
                        type="text"
                        value={item.specialization}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            courses: updateListItem(prev.courses, idx, { specialization: e.target.value }),
                          }))
                        }
                        placeholder={isMedical ? 'General Medicine / Surgery' : 'Computer Science'}
                        className={inputClass}
                      />
                    </FormField>
                    <FormField label="Duration">
                      <input
                        type="text"
                        value={item.duration}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            courses: updateListItem(prev.courses, idx, { duration: e.target.value }),
                          }))
                        }
                        placeholder={isMedical ? '4.5 Years + 1 Year Internship' : '4 Years'}
                        className={inputClass}
                      />
                    </FormField>
                    <FormField label="Eligibility">
                      <input
                        type="text"
                        value={item.eligibility}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            courses: updateListItem(prev.courses, idx, { eligibility: e.target.value }),
                          }))
                        }
                        placeholder={isMedical ? '10+2 PCB (50%) + NEET UG' : '10+2 PCM with 60%'}
                        className={inputClass}
                      />
                    </FormField>
                    <FormField label="Entrance Exam">
                      <input
                        type="text"
                        value={item.entrance_exam}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            courses: updateListItem(prev.courses, idx, { entrance_exam: e.target.value }),
                          }))
                        }
                        placeholder={
                          isMedical
                            ? 'NEET UG / NEET PG / INI-CET'
                            : isManagement
                              ? 'CAT / XAT / MAT / CMAT / GMAT / NMAT / SNAP / CUET'
                              : 'JEE Main / CAT'
                        }
                        className={inputClass}
                      />
                    </FormField>
                    <FormField label="Total Seats">
                      <input
                        type="number"
                        min={0}
                        value={item.total_seats}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            courses: updateListItem(prev.courses, idx, { total_seats: e.target.value }),
                          }))
                        }
                        placeholder="120"
                        className={inputClass}
                      />
                    </FormField>
                    <FormField label="Study Mode">
                      <select
                        value={item.study_mode}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            courses: updateListItem(prev.courses, idx, { study_mode: e.target.value }),
                          }))
                        }
                        className={inputClass}
                      >
                        <option value="">Select mode...</option>
                        {STUDY_MODES.map((m) => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                    </FormField>
                    <FormField label="Academic Year">
                      <input
                        type="text"
                        value={item.academic_year}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            courses: updateListItem(prev.courses, idx, { academic_year: e.target.value }),
                          }))
                        }
                        placeholder="2026-27"
                        className={inputClass}
                      />
                    </FormField>
                    <FormField label="Course Application URL">
                      <input
                        type="url"
                        value={item.application_url}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            courses: updateListItem(prev.courses, idx, { application_url: e.target.value }),
                          }))
                        }
                        placeholder="https://admissions.college.edu/mba"
                        className={inputClass}
                      />
                    </FormField>
                    {isExecMba && (
                      <FormField label="Work Experience Required" hint="Executive MBA requirement">
                        <input
                          type="text"
                          value={item.work_experience_required}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              courses: updateListItem(prev.courses, idx, {
                                work_experience_required: e.target.value,
                              }),
                            }))
                          }
                          placeholder="Minimum 2–5 years full-time managerial experience"
                          className={inputClass}
                        />
                      </FormField>
                    )}
                  </div>
                  <FormField label="Course Description">
                    <textarea
                      rows={2}
                      value={item.course_description}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          courses: updateListItem(prev.courses, idx, { course_description: e.target.value }),
                        }))
                      }
                      placeholder={
                        isExecMba
                          ? 'Weekend / modular / one-year full-time Executive MBA for mid-career professionals.'
                          : 'Program overview, specializations covered, and curriculum structure.'
                      }
                      className={inputClass}
                    />
                  </FormField>
                </div>
                );
              })}
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    courses: [...prev.courses, { ...EMPTY_COURSE }],
                  }))
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border bg-white px-3.5 py-2 text-xs font-semibold text-brand-blue hover:bg-brand-light-blue"
              >
                <Plus className="h-4 w-4" /> Add Course Association
              </button>
            </div>

            {/* Multiple Fee Records */}
            <div className="space-y-4 border-t border-brand-border pt-5">
              <h4 className="text-sm font-semibold text-brand-navy">Fee Records</h4>
              {form.fees.map((fee, fIdx) => {
                const selectedLink = fee.college_course_id
                  ? fee.college_course_id
                  : fee.course_index != null
                    ? `idx:${fee.course_index}`
                    : '';

                return (
                  <div key={fee.id || fIdx} className="rounded-xl border border-brand-border bg-brand-bg/40 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-brand-navy">Fee Record #{fIdx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            fees: prev.fees.filter((_, i) => i !== fIdx),
                          }))
                        }
                        className="inline-flex items-center gap-1 text-xs text-brand-danger hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                      <FormField label="Linked Course">
                        <select
                          value={selectedLink}
                          onChange={(e) => {
                            const val = e.target.value;
                            setForm((prev) => ({
                              ...prev,
                              fees: updateListItem(prev.fees, fIdx, {
                                college_course_id: val.startsWith('idx:') ? '' : val,
                                course_index: val.startsWith('idx:')
                                  ? Number(val.slice(4))
                                  : undefined,
                              }),
                            }));
                          }}
                          className={inputClass}
                        >
                          <option value="">General / All Courses</option>
                          {form.courses.map((c, cIdx) => {
                            const opt = courseOptions.find((o) => o.id === c.course_id);
                            const label = `${opt?.name || c.degree || `Course #${cIdx + 1}`}${c.specialization ? ` (${c.specialization})` : ''}`;
                            const value = c.id || `idx:${cIdx}`;
                            return (
                              <option key={value} value={value}>
                                {label}
                              </option>
                            );
                          })}
                        </select>
                      </FormField>
                      <FormField label="Annual Fee">
                        <input
                          type="number"
                          min={0}
                          value={fee.annual_fee}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              fees: updateListItem(prev.fees, fIdx, { annual_fee: e.target.value }),
                            }))
                          }
                          placeholder="150000"
                          className={inputClass}
                        />
                      </FormField>
                      <FormField label="Total Fee">
                        <input
                          type="number"
                          min={0}
                          value={fee.total_fee}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              fees: updateListItem(prev.fees, fIdx, { total_fee: e.target.value }),
                            }))
                          }
                          placeholder="600000"
                          className={inputClass}
                        />
                      </FormField>
                      <FormField label="Currency">
                        <input
                          type="text"
                          value={fee.currency}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              fees: updateListItem(prev.fees, fIdx, { currency: e.target.value }),
                            }))
                          }
                          placeholder="INR"
                          className={inputClass}
                        />
                      </FormField>
                      <FormField label="Academic Year">
                        <input
                          type="text"
                          value={fee.academic_year}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              fees: updateListItem(prev.fees, fIdx, { academic_year: e.target.value }),
                            }))
                          }
                          placeholder="2026-27"
                          className={inputClass}
                        />
                      </FormField>
                      <FormField label="Fee Notes">
                        <input
                          type="text"
                          value={fee.fee_notes}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              fees: updateListItem(prev.fees, fIdx, { fee_notes: e.target.value }),
                            }))
                          }
                          placeholder="Includes tuition / hostel / academic year note"
                          className={inputClass}
                        />
                      </FormField>
                    </div>
                  </div>
                );
              })}
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    fees: [...prev.fees, { ...EMPTY_FEE }],
                  }))
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border bg-white px-3.5 py-2 text-xs font-semibold text-brand-blue hover:bg-brand-light-blue"
              >
                <Plus className="h-4 w-4" /> Add Fee Record
              </button>
            </div>
          </div>
        </FormSection>
      )}

      {/* Step 5: Admissions (Multiple Records) */}
      {step === 4 && (
        <FormSection title="Step 5: Admission Cycles" description="Manage one or more admission cycles, criteria, deadlines, and application links.">
          <div className="space-y-4">
            {form.admissions.map((adm, idx) => (
              <div key={adm.id || idx} className="rounded-xl border border-brand-border bg-brand-bg/40 p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-brand-navy">Admission Cycle #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        admissions: prev.admissions.filter((_, i) => i !== idx),
                      }))
                    }
                    className="inline-flex items-center gap-1 text-xs text-brand-danger hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField label="Academic Year">
                    <input
                      type="text"
                      value={adm.academic_year}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          admissions: updateListItem(prev.admissions, idx, { academic_year: e.target.value }),
                        }))
                      }
                      placeholder="2026-27"
                      className={inputClass}
                    />
                  </FormField>
                  <FormField label="Notification Title">
                    <input
                      type="text"
                      value={adm.notification_title}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          admissions: updateListItem(prev.admissions, idx, { notification_title: e.target.value }),
                        }))
                      }
                      placeholder="B.Tech Admissions 2026-27"
                      className={inputClass}
                    />
                  </FormField>
                  <FormField label="Cycle Status">
                    <select
                      value={adm.status}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          admissions: updateListItem(prev.admissions, idx, { status: e.target.value }),
                        }))
                      }
                      className={inputClass}
                    >
                      {PUBLICATION_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </FormField>
                </div>
                <FormField label="Admission Process">
                  <RichTextEditor
                    rows={3}
                    value={adm.admission_process}
                    onChange={(val) =>
                      setForm((prev) => ({
                        ...prev,
                        admissions: updateListItem(prev.admissions, idx, { admission_process: val }),
                      }))
                    }
                  />
                </FormField>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField label="Eligibility Criteria">
                    <textarea
                      rows={3}
                      value={adm.eligibility_criteria}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          admissions: updateListItem(prev.admissions, idx, { eligibility_criteria: e.target.value }),
                        }))
                      }
                      className={inputClass}
                    />
                  </FormField>
                  <FormField label="Entrance Exams (comma-separated)">
                    <input
                      type="text"
                      value={adm.entrance_exams}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          admissions: updateListItem(prev.admissions, idx, { entrance_exams: e.target.value }),
                        }))
                      }
                      placeholder={isMedical ? 'NEET UG, NEET PG, INI-CET' : 'JEE Main, CUET, IPU CET'}
                      className={inputClass}
                    />
                  </FormField>
                  <FormField label="Application Start Date">
                    <input
                      type="date"
                      value={adm.application_start_date}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          admissions: updateListItem(prev.admissions, idx, { application_start_date: e.target.value }),
                        }))
                      }
                      className={inputClass}
                    />
                  </FormField>
                  <FormField label="Application Deadline">
                    <input
                      type="date"
                      value={adm.application_end_date}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          admissions: updateListItem(prev.admissions, idx, { application_end_date: e.target.value }),
                        }))
                      }
                      className={inputClass}
                    />
                  </FormField>
                  <FormField label="Official Application URL" hint="Used for public Apply Now button">
                    <input
                      type="url"
                      value={adm.application_url}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          admissions: updateListItem(prev.admissions, idx, { application_url: e.target.value }),
                        }))
                      }
                      placeholder="https://admissions.college.edu/apply"
                      className={inputClass}
                    />
                  </FormField>
                  <FormField label="Counselling Details">
                    <textarea
                      rows={2}
                      value={adm.counselling_details}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          admissions: updateListItem(prev.admissions, idx, { counselling_details: e.target.value }),
                        }))
                      }
                      className={inputClass}
                    />
                  </FormField>
                </div>
                <FormField label="Required Documents">
                  <textarea
                    rows={2}
                    value={adm.required_documents}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        admissions: updateListItem(prev.admissions, idx, { required_documents: e.target.value }),
                      }))
                    }
                    className={inputClass}
                  />
                </FormField>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  admissions: [...prev.admissions, { ...EMPTY_ADMISSION }],
                }))
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border bg-white px-3.5 py-2 text-xs font-semibold text-brand-blue hover:bg-brand-light-blue"
            >
              <Plus className="h-4 w-4" /> Add Admission Cycle
            </button>
          </div>
        </FormSection>
      )}

      {/* Step 6: Conditional Medical & Hospital Details OR Placements */}
      {step === 5 && isMedical && (
        <FormSection
          title="Step 6: Medical & Attached Hospital Details"
          description="Medical seats, NEET eligibility, counselling authority, internship, attached hospital, and clinical departments."
        >
          <div className="space-y-5">
            <FormField label="Medical Course Types">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1">
                {MEDICAL_COURSE_TYPES.map((courseType) => {
                  const checked = form.medical_details.medical_course_types.includes(courseType);
                  return (
                    <label
                      key={courseType}
                      className={cn(
                        'flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium cursor-pointer transition-colors',
                        checked
                          ? 'border-brand-blue bg-brand-light-blue/50 text-brand-navy'
                          : 'border-brand-border bg-white text-brand-secondary hover:bg-brand-bg'
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setForm((prev) => ({
                            ...prev,
                            medical_details: {
                              ...prev.medical_details,
                              medical_course_types: checked
                                ? prev.medical_details.medical_course_types.filter((t) => t !== courseType)
                                : [...prev.medical_details.medical_course_types, courseType],
                            },
                          }))
                        }
                        className="h-3.5 w-3.5 rounded border-brand-border text-brand-blue focus:ring-brand-blue"
                      />
                      {courseType}
                    </label>
                  );
                })}
              </div>
            </FormField>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField label="Annual MBBS Intake (Seats)">
                <input
                  type="number"
                  min={0}
                  value={form.medical_details.mbbs_intake}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      medical_details: { ...prev.medical_details, mbbs_intake: e.target.value },
                    }))
                  }
                  placeholder="e.g., 250"
                  className={inputClass}
                />
              </FormField>
              <FormField label="Postgraduate Seats (MD/MS/DM/M.Ch)">
                <input
                  type="number"
                  min={0}
                  value={form.medical_details.pg_seats}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      medical_details: { ...prev.medical_details, pg_seats: e.target.value },
                    }))
                  }
                  placeholder="e.g., 180"
                  className={inputClass}
                />
              </FormField>
              <FormField label="Hospital Beds">
                <input
                  type="number"
                  min={0}
                  value={form.medical_details.hospital_beds}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      medical_details: { ...prev.medical_details, hospital_beds: e.target.value },
                    }))
                  }
                  placeholder="e.g., 1200"
                  className={inputClass}
                />
              </FormField>
              <FormField label="Recognized By / Approval Authority">
                <input
                  type="text"
                  value={form.medical_details.recognized_by}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      medical_details: { ...prev.medical_details, recognized_by: e.target.value },
                    }))
                  }
                  placeholder="National Medical Commission (NMC)"
                  className={inputClass}
                />
              </FormField>
              <FormField label="Attached Teaching Hospital">
                <input
                  type="text"
                  value={form.medical_details.attached_hospital}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      medical_details: { ...prev.medical_details, attached_hospital: e.target.value },
                    }))
                  }
                  placeholder="e.g., Lok Nayak Hospital / Sharda Hospital"
                  className={inputClass}
                />
              </FormField>
              <FormField label="Counselling Authority">
                <input
                  type="text"
                  value={form.medical_details.counselling_authority}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      medical_details: { ...prev.medical_details, counselling_authority: e.target.value },
                    }))
                  }
                  placeholder="MCC (15% AIQ) & UP DGME / DU / IPU"
                  className={inputClass}
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="NEET Requirement (UG / PG)">
                <textarea
                  rows={2}
                  value={form.medical_details.neet_requirement}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      medical_details: { ...prev.medical_details, neet_requirement: e.target.value },
                    }))
                  }
                  placeholder="Qualifying NEET UG score for MBBS; NEET PG / INI-CET for MD/MS."
                  className={inputClass}
                />
              </FormField>
              <FormField label="Counselling Process Details">
                <textarea
                  rows={2}
                  value={form.medical_details.counselling_process}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      medical_details: { ...prev.medical_details, counselling_process: e.target.value },
                    }))
                  }
                  placeholder="15% All India Quota via MCC & 85% State/Institutional Quota."
                  className={inputClass}
                />
              </FormField>
              <FormField label="Compulsory Internship Details">
                <textarea
                  rows={2}
                  value={form.medical_details.internship_details}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      medical_details: { ...prev.medical_details, internship_details: e.target.value },
                    }))
                  }
                  placeholder="1-year Compulsory Rotating Medical Internship (CRMI) at attached teaching hospital."
                  className={inputClass}
                />
              </FormField>
              <FormField label="Clinical Facilities">
                <textarea
                  rows={2}
                  value={form.medical_details.clinical_facilities}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      medical_details: { ...prev.medical_details, clinical_facilities: e.target.value },
                    }))
                  }
                  placeholder="OPD, ICU, NICU, PICU, Emergency & Trauma Care, Operation Theatres, Blood Bank."
                  className={inputClass}
                />
              </FormField>
            </div>

            <FormField label="Medical Departments (comma-separated)">
              <input
                type="text"
                value={form.medical_details.medical_departments}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    medical_details: { ...prev.medical_details, medical_departments: e.target.value },
                  }))
                }
                placeholder="Anatomy, Physiology, General Medicine, General Surgery, Pediatrics, Orthopedics, Cardiology"
                className={inputClass}
              />
            </FormField>
          </div>
        </FormSection>
      )}

      {/* Step 6: Placements (Multiple Years for non-Medical categories) */}
      {step === 5 && !isMedical && (
        <FormSection title="Step 6: Placements" description="Track verified placement statistics across multiple years.">
          <div className="space-y-4">
            {form.placements.map((plc, idx) => (
              <div key={plc.id || idx} className="rounded-xl border border-brand-border bg-brand-bg/40 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-brand-navy">Placement Record #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        placements: prev.placements.filter((_, i) => i !== idx),
                      }))
                    }
                    className="inline-flex items-center gap-1 text-xs text-brand-danger hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField label="Placement Year">
                    <input
                      type="number"
                      value={plc.placement_year}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          placements: updateListItem(prev.placements, idx, { placement_year: e.target.value }),
                        }))
                      }
                      placeholder="2026"
                      className={inputClass}
                    />
                  </FormField>
                  <FormField label="Average Package (INR)">
                    <input
                      type="number"
                      value={plc.average_package}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          placements: updateListItem(prev.placements, idx, { average_package: e.target.value }),
                        }))
                      }
                      className={inputClass}
                    />
                  </FormField>
                  <FormField label="Median Package (INR)">
                    <input
                      type="number"
                      value={plc.median_package}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          placements: updateListItem(prev.placements, idx, { median_package: e.target.value }),
                        }))
                      }
                      className={inputClass}
                    />
                  </FormField>
                  <FormField label="Highest Package (INR)">
                    <input
                      type="number"
                      value={plc.highest_package}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          placements: updateListItem(prev.placements, idx, { highest_package: e.target.value }),
                        }))
                      }
                      className={inputClass}
                    />
                  </FormField>
                  <FormField label="Placement Percentage (%)">
                    <input
                      type="number"
                      step="0.01"
                      value={plc.placement_percentage}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          placements: updateListItem(prev.placements, idx, { placement_percentage: e.target.value }),
                        }))
                      }
                      className={inputClass}
                    />
                  </FormField>
                  <FormField label="Top Recruiters (comma-separated)">
                    <input
                      type="text"
                      value={plc.top_recruiters}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          placements: updateListItem(prev.placements, idx, { top_recruiters: e.target.value }),
                        }))
                      }
                      placeholder="Google, Microsoft, TCS, Deloitte"
                      className={inputClass}
                    />
                  </FormField>
                </div>
                <FormField label="Placement Report URL">
                  <input
                    type="url"
                    value={plc.placement_report_url}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        placements: updateListItem(prev.placements, idx, { placement_report_url: e.target.value }),
                      }))
                    }
                    className={inputClass}
                  />
                </FormField>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  placements: [...prev.placements, { ...EMPTY_PLACEMENT }],
                }))
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border bg-white px-3.5 py-2 text-xs font-semibold text-brand-blue hover:bg-brand-light-blue"
            >
              <Plus className="h-4 w-4" /> Add Placement Year
            </button>
          </div>
        </FormSection>
      )}

      {/* Step 7: Rankings (Multiple Agencies & Years) */}
      {step === 6 && (
        <FormSection title="Step 7: Rankings & Accreditations" description="Add rankings across NIRF, IIRF, Outlook, QS, and NAAC grades.">
          <div className="space-y-4">
            {form.rankings.map((rnk, idx) => (
              <div key={rnk.id || idx} className="rounded-xl border border-brand-border bg-brand-bg/40 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-brand-navy">Ranking Record #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        rankings: prev.rankings.filter((_, i) => i !== idx),
                      }))
                    }
                    className="inline-flex items-center gap-1 text-xs text-brand-danger hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField label="Ranking Agency">
                    <input
                      type="text"
                      value={rnk.agency}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          rankings: updateListItem(prev.rankings, idx, { agency: e.target.value }),
                        }))
                      }
                      placeholder="NIRF / IIRF / QS"
                      className={inputClass}
                    />
                  </FormField>
                  <FormField label="Ranking Position">
                    <input
                      type="text"
                      value={rnk.rank_position}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          rankings: updateListItem(prev.rankings, idx, { rank_position: e.target.value }),
                        }))
                      }
                      placeholder="#27 in Engineering"
                      className={inputClass}
                    />
                  </FormField>
                  <FormField label="Ranking Year">
                    <input
                      type="number"
                      value={rnk.ranking_year}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          rankings: updateListItem(prev.rankings, idx, { ranking_year: e.target.value }),
                        }))
                      }
                      placeholder="2026"
                      className={inputClass}
                    />
                  </FormField>
                  <FormField label="Accreditation">
                    <input
                      type="text"
                      value={rnk.accreditation}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          rankings: updateListItem(prev.rankings, idx, { accreditation: e.target.value }),
                        }))
                      }
                      className={inputClass}
                    />
                  </FormField>
                  <FormField label="NAAC Grade">
                    <input
                      type="text"
                      value={rnk.naac_grade}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          rankings: updateListItem(prev.rankings, idx, { naac_grade: e.target.value }),
                        }))
                      }
                      placeholder="A+"
                      className={inputClass}
                    />
                  </FormField>
                  <FormField label="NIRF Ranking">
                    <input
                      type="number"
                      value={rnk.nirf_ranking}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          rankings: updateListItem(prev.rankings, idx, { nirf_ranking: e.target.value }),
                        }))
                      }
                      className={inputClass}
                    />
                  </FormField>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  rankings: [...prev.rankings, { ...EMPTY_RANKING }],
                }))
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border bg-white px-3.5 py-2 text-xs font-semibold text-brand-blue hover:bg-brand-light-blue"
            >
              <Plus className="h-4 w-4" /> Add Ranking Record
            </button>
          </div>
        </FormSection>
      )}

      {/* Step 8: Facilities */}
      {step === 7 && (
        <FormSection title="Step 8: Campus Facilities" description="Select all facilities available on campus.">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {facilityChoices.map((facility) => {
              const checked = form.facilities.includes(facility);
              return (
                <label
                  key={facility}
                  className={cn(
                    'flex items-center gap-2.5 rounded-xl border p-3.5 text-sm font-medium cursor-pointer transition-colors',
                    checked
                      ? 'border-brand-blue bg-brand-light-blue/50 text-brand-navy'
                      : 'border-brand-border bg-white text-brand-secondary hover:bg-brand-bg'
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setForm((prev) => ({
                        ...prev,
                        facilities: checked
                          ? prev.facilities.filter((f) => f !== facility)
                          : [...prev.facilities, facility],
                      }))
                    }
                    className="h-4 w-4 rounded border-brand-border text-brand-blue focus:ring-brand-blue"
                  />
                  {facility}
                </label>
              );
            })}
          </div>
        </FormSection>
      )}

      {/* Step 9: Gallery */}
      {step === 8 && (
        <FormSection title="Step 9: Campus Gallery" description="Upload one or multiple campus images with titles, descriptions, and display order.">
          <ImageUploader
            value=""
            multiple
            onChange={(url) => {
              if (!url) return;
              setForm((prev) => ({
                ...prev,
                gallery: [
                  ...prev.gallery,
                  {
                    image_url: url,
                    title: '',
                    caption: '',
                    sort_order: String(prev.gallery.length),
                  },
                ],
              }));
            }}
            onUploadMultiple={(urls) => {
              if (!urls.length) return;
              setForm((prev) => ({
                ...prev,
                gallery: [
                  ...prev.gallery,
                  ...urls.map((url, offset) => ({
                    image_url: url,
                    title: '',
                    caption: '',
                    sort_order: String(prev.gallery.length + offset),
                  })),
                ],
              }));
            }}
            bucket="college-gallery"
            folder="gallery"
            label="Upload Campus Gallery Images"
          />
          {form.gallery.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              {form.gallery.map((g, idx) => (
                <div
                  key={`${g.image_url}-${idx}`}
                  className="rounded-xl border border-brand-border bg-brand-bg/30 p-3 space-y-2.5"
                >
                  <ImageUploader
                    value={g.image_url}
                    onChange={(nextUrl) => {
                      if (!nextUrl) {
                        setForm((prev) => ({
                          ...prev,
                          gallery: prev.gallery.filter((_, i) => i !== idx),
                        }));
                        return;
                      }
                      setForm((prev) => ({
                        ...prev,
                        gallery: updateListItem(prev.gallery, idx, { image_url: nextUrl }),
                      }));
                    }}
                    bucket="college-gallery"
                    folder="gallery"
                    label="Replace Gallery Image"
                    previewVariant="landscape"
                  />
                  <input
                    type="text"
                    value={g.title}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        gallery: updateListItem(prev.gallery, idx, { title: e.target.value }),
                      }))
                    }
                    placeholder="Image title..."
                    className={inputClass}
                  />
                  <input
                    type="text"
                    value={g.caption}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        gallery: updateListItem(prev.gallery, idx, { caption: e.target.value }),
                      }))
                    }
                    placeholder="Image description..."
                    className={inputClass}
                  />
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-brand-secondary shrink-0">Order:</span>
                    <input
                      type="number"
                      min={0}
                      value={g.sort_order}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          gallery: updateListItem(prev.gallery, idx, { sort_order: e.target.value }),
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const next = [...form.gallery];
                          [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                          setForm({ ...form, gallery: next });
                        }}
                        className="rounded border border-brand-border p-1 text-brand-secondary hover:text-brand-navy disabled:opacity-40"
                        title="Move up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === form.gallery.length - 1}
                        onClick={() => {
                          const next = [...form.gallery];
                          [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                          setForm({ ...form, gallery: next });
                        }}
                        className="rounded border border-brand-border p-1 text-brand-secondary hover:text-brand-navy disabled:opacity-40"
                        title="Move down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          gallery: prev.gallery.filter((_, i) => i !== idx),
                        }))
                      }
                      className="inline-flex items-center gap-1 text-xs text-brand-danger hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </FormSection>
      )}

      {/* Step 10: SEO */}
      {step === 9 && (
        <FormSection title="Step 10: SEO Settings" description="Search engine metadata consumed by the future public website.">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Meta Title">
              <input
                type="text"
                value={form.seo.meta_title}
                onChange={(e) => setForm({ ...form, seo: { ...form.seo, meta_title: e.target.value } })}
                className={inputClass}
              />
            </FormField>
            <FormField label="Focus Keyword">
              <input
                type="text"
                value={form.seo.focus_keyword}
                onChange={(e) => setForm({ ...form, seo: { ...form.seo, focus_keyword: e.target.value } })}
                className={inputClass}
              />
            </FormField>
            <FormField label="Canonical URL">
              <input
                type="url"
                value={form.seo.canonical_url}
                onChange={(e) => setForm({ ...form, seo: { ...form.seo, canonical_url: e.target.value } })}
                className={inputClass}
              />
            </FormField>
            <FormField label="SEO Slug">
              <input
                type="text"
                value={form.seo.seo_slug}
                onChange={(e) => setForm({ ...form, seo: { ...form.seo, seo_slug: e.target.value } })}
                className={inputClass}
              />
            </FormField>
          </div>
          <FormField label="Meta Description">
            <textarea
              rows={3}
              value={form.seo.meta_description}
              onChange={(e) => setForm({ ...form, seo: { ...form.seo, meta_description: e.target.value } })}
              className={inputClass}
            />
          </FormField>
          <FormField label="Open Graph Image">
            <ImageUploader
              value={form.seo.og_image_url}
              onChange={(url) => setForm({ ...form, seo: { ...form.seo, og_image_url: url } })}
              bucket="college-images"
              folder="og"
              label="Upload OG Image"
            />
          </FormField>
        </FormSection>
      )}

      {/* Step 11: Data Verification */}
      {step === 10 && (
        <FormSection title="Step 11: Data Verification" description="Track data provenance and verification status.">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Information Source">
              <input
                type="text"
                value={form.verification.information_source}
                onChange={(e) =>
                  setForm({
                    ...form,
                    verification: { ...form.verification, information_source: e.target.value },
                  })
                }
                placeholder="Official College Brochure / NIRF 2025"
                className={inputClass}
              />
            </FormField>
            <FormField label="Source URL">
              <input
                type="url"
                value={form.verification.source_url}
                onChange={(e) =>
                  setForm({
                    ...form,
                    verification: { ...form.verification, source_url: e.target.value },
                  })
                }
                className={inputClass}
              />
            </FormField>
            <FormField label="Last Verified Date">
              <input
                type="date"
                value={form.verification.last_verified_at}
                onChange={(e) =>
                  setForm({
                    ...form,
                    verification: { ...form.verification, last_verified_at: e.target.value },
                  })
                }
                className={inputClass}
              />
            </FormField>
            <FormField label="Verification Status">
              <select
                value={form.verification.verification_status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    verification: { ...form.verification, verification_status: e.target.value },
                  })
                }
                className={inputClass}
              >
                <option value="PENDING">Pending</option>
                <option value="VERIFIED">Verified</option>
                <option value="NEEDS_REVIEW">Needs Review</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </FormField>
          </div>
          <FormField label="Internal Admin Notes">
            <textarea
              rows={3}
              value={form.verification.internal_notes}
              onChange={(e) =>
                setForm({
                  ...form,
                  verification: { ...form.verification, internal_notes: e.target.value },
                })
              }
              className={inputClass}
            />
          </FormField>
        </FormSection>
      )}

      {/* Footer Actions Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border border-brand-border bg-white p-4 shadow-card">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-brand-border bg-white px-3 py-2 text-xs font-medium text-brand-navy hover:bg-brand-bg disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" /> Previous
          </button>
          <button
            type="button"
            disabled={step === stepLabels.length - 1}
            onClick={() => setStep((s) => Math.min(stepLabels.length - 1, s + 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-brand-border bg-white px-3 py-2 text-xs font-medium text-brand-navy hover:bg-brand-bg disabled:opacity-40"
          >
            Next <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border bg-white px-3.5 py-2 text-xs font-semibold text-brand-navy hover:bg-brand-bg"
          >
            <Eye className="h-3.5 w-3.5" /> Preview
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSubmit('DRAFT')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border bg-white px-4 py-2 text-xs font-semibold text-brand-navy hover:bg-brand-bg disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSubmit('PUBLISHED')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            {mode === 'edit' ? 'Update & Publish' : 'Publish College'}
          </button>
        </div>
      </div>

      {/* Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-navy/50 p-4">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-brand-border bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-brand-border pb-3 mb-4">
              <div>
                <h3 className="text-lg font-bold text-brand-navy">
                  {form.basic.name || 'Untitled College'}
                </h3>
                <p className="text-xs text-brand-secondary">
                  {form.location.city}, {form.location.state} • {form.basic.college_type}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="rounded p-1 text-brand-secondary hover:text-brand-navy"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 text-sm text-brand-navy">
              <p className="text-brand-secondary">
                {form.overview.short_description || 'No short description provided.'}
              </p>
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-brand-bg p-4 text-xs">
                <div>
                  <span className="text-brand-secondary">Category / Ownership:</span>{' '}
                  <strong>{form.basic.category || '—'} • {form.basic.college_type}</strong>
                </div>
                {isMedical && (
                  <>
                    <div>
                      <span className="text-brand-secondary">MBBS Intake / Beds:</span>{' '}
                      <strong>
                        {form.medical_details.mbbs_intake || '—'} seats /{' '}
                        {form.medical_details.hospital_beds || '—'} beds
                      </strong>
                    </div>
                    <div>
                      <span className="text-brand-secondary">Hospital:</span>{' '}
                      <strong>{form.medical_details.attached_hospital || '—'}</strong>
                    </div>
                  </>
                )}
                <div>
                  <span className="text-brand-secondary">Established:</span>{' '}
                  <strong>{form.basic.established_year || '—'}</strong>
                </div>
                <div>
                  <span className="text-brand-secondary">Courses / Fees:</span>{' '}
                  <strong>{form.courses.length} / {form.fees.length}</strong>
                </div>
                <div>
                  <span className="text-brand-secondary">Admissions / Placements / Rankings:</span>{' '}
                  <strong>{form.admissions.length} / {form.placements.length} / {form.rankings.length}</strong>
                </div>
                <div>
                  <span className="text-brand-secondary">Verification:</span>{' '}
                  <strong>{form.verification.verification_status}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
