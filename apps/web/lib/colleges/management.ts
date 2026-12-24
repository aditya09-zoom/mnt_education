export interface ManagementProgramCard {
  id: 'mba' | 'bba' | 'executive-mba';
  programGroup: 'MBA' | 'BBA' | 'Executive MBA';
  courseSlug: 'mba-pgdm' | 'bba' | 'executive-mba';
  title: string;
  shortTitle: string;
  href: string;
  duration: string;
  examsLabel: string;
  audience: string;
  description: string;
}

export interface ManagementStateEntry {
  slug: string;
  state: string;
  label: string;
  highlights: string;
}

export interface ManagementFaqItem {
  question: string;
  answer: string;
}

export const MANAGEMENT_PROGRAMS: ManagementProgramCard[] = [
  {
    id: 'mba',
    programGroup: 'MBA',
    courseSlug: 'mba-pgdm',
    title: 'MBA & PGDM Colleges',
    shortTitle: 'MBA / PGDM',
    href: '/mba-colleges',
    duration: '1–2 Years Full-Time',
    examsLabel: 'CAT, XAT, GMAT, NMAT, SNAP, CMAT',
    audience: 'Graduates & Final-Year Students',
    description:
      'Compare IIMs, IIT management departments, FMS Delhi, XLRI, SPJIMR, ISB, and leading PGDM institutes across specialization tracks, ROI, and placement statistics.',
  },
  {
    id: 'bba',
    programGroup: 'BBA',
    courseSlug: 'bba',
    title: 'BBA, BMS & IPM Colleges',
    shortTitle: 'BBA / BMS / IPM',
    href: '/bba-colleges',
    duration: '3–5 Years UG & Integrated',
    examsLabel: 'CUET UG, IPMAT, JIPMAT, NPAT, SET',
    audience: 'Class 12 / 10+2 Aspirants',
    description:
      'Discover India’s premier undergraduate business degrees and 5-year Integrated BBA+MBA tracks across Delhi University, IIM Indore, IIM Bodh Gaya, NMIMS, SCMS, and Christ University.',
  },
  {
    id: 'executive-mba',
    programGroup: 'Executive MBA',
    courseSlug: 'executive-mba',
    title: 'Executive MBA Colleges',
    shortTitle: 'Executive MBA',
    href: '/executive-mba-colleges',
    duration: '1–2 Years Residential / Hybrid',
    examsLabel: 'GMAT, GRE, CAT, XAT & Experience',
    audience: 'Working Professionals (2–10+ Yrs Exp.)',
    description:
      'Evaluate EPGP, PGPX, MBAEx, PGPMAX, and weekend/hybrid executive programs built for experienced managers, consultants, and entrepreneurs.',
  },
];

export const MANAGEMENT_STUDY_MODES = ['Regular', 'Hybrid', 'Online', 'Distance'] as const;

export const MANAGEMENT_ENTRANCE_EXAMS = [
  'CAT',
  'XAT',
  'GMAT',
  'NMAT',
  'SNAP',
  'MAT',
  'CMAT',
  'CUET',
  'IPMAT',
  'NPAT',
  'SET',
] as const;

export const MANAGEMENT_STATES: ManagementStateEntry[] = [
  {
    slug: 'maharashtra',
    state: 'Maharashtra',
    label: 'Maharashtra',
    highlights: 'IIM Mumbai, SPJIMR, JBIMS, NMIMS Mumbai, SIBM Pune, SCMS Pune',
  },
  {
    slug: 'delhi',
    state: 'Delhi',
    label: 'Delhi',
    highlights: 'FMS Delhi, IIFT Delhi, SSCBS Delhi, IIT Delhi DoMS, IMI New Delhi, DTU',
  },
  {
    slug: 'uttar-pradesh',
    state: 'Uttar Pradesh',
    label: 'Uttar Pradesh',
    highlights: 'IIM Lucknow, IIT Kanpur IME, IMT Ghaziabad, SCMS Noida, KIET',
  },
  {
    slug: 'karnataka',
    state: 'Karnataka',
    label: 'Karnataka',
    highlights: 'IIM Bangalore, Christ University Bengaluru, TAPMI Manipal',
  },
  {
    slug: 'haryana',
    state: 'Haryana',
    label: 'Haryana',
    highlights: 'MDI Gurgaon, O.P. Jindal Global University, The NorthCap University',
  },
  {
    slug: 'gujarat',
    state: 'Gujarat',
    label: 'Gujarat',
    highlights: 'IIM Ahmedabad (IIMA), Institute of Management Nirma University',
  },
  {
    slug: 'tamil-nadu',
    state: 'Tamil Nadu',
    label: 'Tamil Nadu',
    highlights: 'IIT Madras DoMS, IIM Tiruchirappalli, LIBA Chennai',
  },
  {
    slug: 'west-bengal',
    state: 'West Bengal',
    label: 'West Bengal',
    highlights: "IIM Calcutta, St. Xavier's University Kolkata",
  },
  {
    slug: 'telangana',
    state: 'Telangana',
    label: 'Telangana',
    highlights: 'Indian School of Business (ISB) Hyderabad, IBS Hyderabad',
  },
  {
    slug: 'madhya-pradesh',
    state: 'Madhya Pradesh',
    label: 'Madhya Pradesh',
    highlights: 'IIM Indore (PGP, IPMAT Integrated BBA+MBA & EPGP)',
  },
  {
    slug: 'rajasthan',
    state: 'Rajasthan',
    label: 'Rajasthan',
    highlights: 'IIM Udaipur (MBA & 1-Year GSCM/DEM)',
  },
  {
    slug: 'jharkhand',
    state: 'Jharkhand',
    label: 'Jharkhand',
    highlights: 'XLRI Xavier School of Management Jamshedpur',
  },
  {
    slug: 'odisha',
    state: 'Odisha',
    label: 'Odisha',
    highlights: 'XIM University (XIMB Bhubaneswar)',
  },
  {
    slug: 'kerala',
    state: 'Kerala',
    label: 'Kerala',
    highlights: 'IIM Kozhikode (PGP, PGP-Finance & Hybrid Executive MBA)',
  },
  {
    slug: 'bihar',
    state: 'Bihar',
    label: 'Bihar',
    highlights: 'IIM Bodh Gaya (MBA & JIPMAT Integrated BBA+MBA)',
  },
  {
    slug: 'punjab',
    state: 'Punjab',
    label: 'Punjab',
    highlights: 'IIM Amritsar (MBA, Business Analytics & Hybrid EMBA)',
  },
  {
    slug: 'uttarakhand',
    state: 'Uttarakhand',
    label: 'Uttarakhand',
    highlights: 'IIM Kashipur (MBA, MBA Analytics & Blended EMBA)',
  },
  {
    slug: 'himachal-pradesh',
    state: 'Himachal Pradesh',
    label: 'Himachal Pradesh',
    highlights: 'IIM Sirmaur (MBA, Tourism Management & Executive MBA)',
  },
  {
    slug: 'andhra-pradesh',
    state: 'Andhra Pradesh',
    label: 'Andhra Pradesh',
    highlights: 'IIM Visakhapatnam (PGP & Blended EMBA)',
  },
];

export function resolveManagementStateSlug(stateSlug: string): ManagementStateEntry | null {
  const norm = decodeURIComponent(stateSlug).trim().toLowerCase();
  return (
    MANAGEMENT_STATES.find(
      (item) =>
        item.slug === norm ||
        item.state.toLowerCase().replace(/\s+/g, '-') === norm
    ) ?? null
  );
}

export const MANAGEMENT_HUB_FAQS: ManagementFaqItem[] = [
  {
    question: 'What is the difference between MBA/PGDM, BBA, and Executive MBA on CampusGuide?',
    answer:
      'MBA/PGDM are postgraduate management degrees/diplomas for graduates; BBA, BMS, and 5-year IPM tracks serve Class 12 students entering undergraduate management; Executive MBA (EPGP, PGPX, MBAEx, PGPMAX) is specifically built for working professionals with 2 to 10+ years of full-time experience.',
  },
  {
    question: 'Which states and cities are included in the Pan-India Management Colleges directory?',
    answer:
      'CampusGuide covers verified management institutions across India including Maharashtra (Mumbai, Pune), Delhi, Uttar Pradesh (Lucknow, Kanpur, Noida, Ghaziabad), Karnataka (Bengaluru, Manipal), Gujarat (Ahmedabad), West Bengal (Kolkata), Telangana (Hyderabad), Tamil Nadu (Chennai, Trichy), Haryana (Gurugram, Sonipat), Kerala, Madhya Pradesh, Jharkhand, Rajasthan, Odisha, Bihar, Punjab, Uttarakhand, Himachal Pradesh, and Andhra Pradesh.',
  },
  {
    question: 'Which entrance exams are accepted by Indian MBA, BBA, and Executive MBA colleges?',
    answer:
      'MBA/PGDM programs accept CAT, XAT, NMAT, SNAP, CMAT, MAT, and GMAT depending on the school. BBA/BMS/IPM colleges use CUET UG, IPMAT, JIPMAT, NPAT, SET, or institute tests. Executive MBA programs commonly evaluate GMAT, GRE, CAT, or EMAT alongside mandatory full-time work experience.',
  },
  {
    question: 'Can a single university offer MBA, BBA, and Executive MBA together on CampusGuide?',
    answer:
      'Yes. Multi-program institutions such as IIM Indore, NMIMS Mumbai, Christ University Bengaluru, and IIFT/MDI/IMT list each program distinctly under their single verified college profile, complete with separate tuition, duration, exam criteria, and work-experience requirements where applicable.',
  },
  {
    question: 'How do I compare IIMs, Private PGDM schools, and BBA colleges side by side?',
    answer:
      'Use the Compare button on up to 4 management colleges across India or visit the Compare page to evaluate total fees, average and highest CTC, accreditation (AACSB, AMBA, EQUIS, NAAC), NIRF rank, entrance exams, and facilities.',
  },
];
