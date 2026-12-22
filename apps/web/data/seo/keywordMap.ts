export type SearchIntent =
  | 'informational'
  | 'navigational'
  | 'commercial'
  | 'transactional'
  | 'local';

export interface PageKeywordEntry {
  routeKey: string;
  urlPattern: string;
  parentPage: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  longTailKeywords: string[];
  questionKeywords: string[];
  searchIntent: SearchIntent[];
  targetAudience: string;
  semanticEntities: string[];
  internalLinkTargets: string[];
  proposedNotes: string;
}

/**
 * Proposed target keyword map for MMT Education (CampusGuide).
 * Note: Search volumes and keyword difficulty metrics are intentionally omitted
 * because live Google Keyword Planner / Search Console metrics are not connected.
 */
export const KEYWORD_MAP: Record<string, PageKeywordEntry> = {
  home: {
    routeKey: 'home',
    urlPattern: '/',
    parentPage: '/',
    primaryKeyword: 'best colleges in Uttar Pradesh and Delhi NCR',
    secondaryKeywords: [
      'MMT Education CampusGuide',
      'college discovery platform Uttar Pradesh',
      'compare college fees courses placements UP',
      'admission guidance Noida Greater Noida',
    ],
    longTailKeywords: [
      'compare colleges in Noida and Greater Noida by fees and placements',
      'free college admission counselling Uttar Pradesh',
    ],
    questionKeywords: [
      'Which colleges are best in Delhi NCR and Uttar Pradesh?',
      'How to compare college fees and placements in Uttar Pradesh?',
      'How to fill counselling choices for B.Tech and Law in UP?',
    ],
    searchIntent: ['navigational', 'informational', 'commercial'],
    targetAudience: '12th-grade students, entrance exam aspirants (JEE Main, CLAT, CUET, NEET, CAT), and parents',
    semanticEntities: ['MMT Education', 'CampusGuide', 'Uttar Pradesh', 'Delhi NCR', 'Noida', 'Greater Noida'],
    internalLinkTargets: [
      '/colleges',
      '/colleges?state=Uttar%20Pradesh&stream=Engineering',
      '/colleges?state=Uttar%20Pradesh&stream=Law',
      '/colleges?state=Uttar%20Pradesh&city=Noida',
      '/colleges?state=Uttar%20Pradesh&city=Greater%20Noida',
      '/free-counselling',
    ],
    proposedNotes: 'Targets broad multi-stream UP & Delhi NCR brand + discovery intent without cannibalizing city or stream pages.',
  },
  collegesHub: {
    routeKey: 'collegesHub',
    urlPattern: '/colleges',
    parentPage: '/',
    primaryKeyword: 'colleges in Uttar Pradesh',
    secondaryKeywords: [
      'top colleges in Noida and Greater Noida',
      'explore colleges UP fees placements',
      'Uttar Pradesh college directory',
    ],
    longTailKeywords: [
      'best accredited colleges in Uttar Pradesh with annual fee structure',
      'compare Greater Noida and Noida colleges side by side',
    ],
    questionKeywords: [
      'How can I find the best colleges in Uttar Pradesh?',
      'Which cities in Uttar Pradesh are covered by MMT Education?',
      'Where can I check verified college placements and fee details?',
    ],
    searchIntent: ['commercial', 'informational', 'local'],
    targetAudience: 'Students researching accredited institutions across Uttar Pradesh',
    semanticEntities: ['Uttar Pradesh Higher Education', 'Greater Noida', 'Noida', 'UGC', 'AICTE', 'NAAC', 'BCI'],
    internalLinkTargets: [
      '/',
      '/colleges?state=Uttar%20Pradesh&stream=Engineering',
      '/colleges?state=Uttar%20Pradesh&stream=Law',
      '/colleges?state=Uttar%20Pradesh&city=Greater%20Noida',
      '/colleges?state=Uttar%20Pradesh&city=Noida',
      '/free-counselling',
    ],
    proposedNotes: 'Parent hub for the entire college directory silo.',
  },
  engineeringUP: {
    routeKey: 'engineeringUP',
    urlPattern: '/colleges?state=Uttar%20Pradesh&stream=Engineering',
    parentPage: '/colleges',
    primaryKeyword: 'B.Tech colleges in Noida and Greater Noida Uttar Pradesh',
    secondaryKeywords: [
      'engineering colleges in Uttar Pradesh',
      'top B.Tech institutes in Gautam Budh Nagar',
      'JEE Main UPTAC B.Tech colleges Noida',
      'B.Tech CSE AI ML fees Noida',
    ],
    longTailKeywords: [
      'best private B.Tech colleges in Noida and Greater Noida with placements',
      'B.Tech Computer Science annual fees in Noida colleges',
    ],
    questionKeywords: [
      'Which are the top B.Tech colleges in Noida and Greater Noida?',
      'What are the B.Tech fees and average placements in Noida?',
      'Which entrance exams are accepted for Engineering in Uttar Pradesh?',
    ],
    searchIntent: ['commercial', 'local'],
    targetAudience: 'JEE Main & UPTAC B.Tech aspirants evaluating Engineering campuses in Noida/Greater Noida',
    semanticEntities: ['B.Tech', 'JEE Main', 'UPTAC', 'Computer Science and Engineering', 'AI & ML', 'Noida', 'Greater Noida'],
    internalLinkTargets: [
      '/colleges',
      '/colleges/jaypee-institute-of-information-technology-noida',
      '/colleges/amity-university-noida',
      '/colleges/jss-academy-of-technical-education-noida',
      '/free-counselling?stream=Engineering',
    ],
    proposedNotes: 'Primary commercial silo landing view for Engineering / B.Tech.',
  },
  lawUP: {
    routeKey: 'lawUP',
    urlPattern: '/colleges?state=Uttar%20Pradesh&stream=Law',
    parentPage: '/colleges',
    primaryKeyword: 'law colleges in Uttar Pradesh Noida Greater Noida',
    secondaryKeywords: [
      'BA LLB colleges in Greater Noida and Noida',
      'BCI approved law schools Uttar Pradesh',
      'CLAT CUET law colleges Delhi NCR UP',
    ],
    longTailKeywords: [
      'top 5 year integrated BA LLB and BBA LLB colleges in Noida Greater Noida',
      'LLM programs and law college fees in Greater Noida',
    ],
    questionKeywords: [
      'Which law colleges in Greater Noida accept CLAT and CUET scores?',
      'Are Noida and Greater Noida law schools approved by BCI?',
    ],
    searchIntent: ['commercial', 'local'],
    targetAudience: 'CLAT, CUET-UG/PG & AILET law aspirants targeting BA LL.B, BBA LL.B, LL.B, and LL.M',
    semanticEntities: ['Bar Council of India (BCI)', 'BA LL.B', 'BBA LL.B', 'LL.M', 'CLAT', 'CUET', 'Greater Noida'],
    internalLinkTargets: [
      '/colleges',
      '/colleges/lloyd-law-college-greater-noida',
      '/colleges/amity-law-school-amity-university-noida',
      '/colleges/school-of-law-bennett-university-greater-noida',
      '/colleges/school-of-law-galgotias-university-greater-noida',
      '/free-counselling?stream=Law',
    ],
    proposedNotes: 'Primary commercial silo landing view for Law.',
  },
  cityNoida: {
    routeKey: 'cityNoida',
    urlPattern: '/colleges?state=Uttar%20Pradesh&city=Noida',
    parentPage: '/colleges',
    primaryKeyword: 'colleges in Noida Uttar Pradesh',
    secondaryKeywords: [
      'top universities and institutes in Noida',
      'Noida Sector 62 and Sector 125 colleges',
      'Noida B.Tech and Law colleges',
    ],
    longTailKeywords: [
      'best accredited colleges in Noida with fee structure and placements',
    ],
    questionKeywords: [
      'Which verified colleges are located in Noida, Uttar Pradesh?',
    ],
    searchIntent: ['local', 'commercial'],
    targetAudience: 'Students specifically filtering campuses located in Noida',
    semanticEntities: ['Noida', 'Gautam Budh Nagar', 'Uttar Pradesh', 'JIIT', 'Amity University', 'JSSATE'],
    internalLinkTargets: ['/colleges', '/colleges?state=Uttar%20Pradesh&city=Greater%20Noida', '/free-counselling?city=Noida'],
    proposedNotes: 'Local city silo hub for Noida.',
  },
  cityGreaterNoida: {
    routeKey: 'cityGreaterNoida',
    urlPattern: '/colleges?state=Uttar%20Pradesh&city=Greater%20Noida',
    parentPage: '/colleges',
    primaryKeyword: 'colleges in Greater Noida Uttar Pradesh',
    secondaryKeywords: [
      'Knowledge Park colleges Greater Noida',
      'Greater Noida engineering and law institutes',
    ],
    longTailKeywords: [
      'top B.Tech and Law colleges in Knowledge Park Greater Noida',
    ],
    questionKeywords: [
      'Which verified colleges are located in Greater Noida, Uttar Pradesh?',
    ],
    searchIntent: ['local', 'commercial'],
    targetAudience: 'Students specifically filtering campuses located in Greater Noida',
    semanticEntities: ['Greater Noida', 'Knowledge Park', 'Gautam Budh Nagar', 'Bennett University', 'Galgotias University', 'Lloyd Law College'],
    internalLinkTargets: ['/colleges', '/colleges?state=Uttar%20Pradesh&city=Noida', '/free-counselling?city=Greater%20Noida'],
    proposedNotes: 'Local city silo hub for Greater Noida.',
  },
  collegeDetail: {
    routeKey: 'collegeDetail',
    urlPattern: '/colleges/[slug]',
    parentPage: '/colleges',
    primaryKeyword: '[College Name] courses fees admissions placements',
    secondaryKeywords: [
      '[College Name] [City] annual fees',
      '[College Name] eligibility and entrance exams',
      '[College Name] rankings accreditation campus facilities',
    ],
    longTailKeywords: [
      '[College Name] [City] placement average and highest package',
      '[College Name] hostel facilities scholarships FAQs',
    ],
    questionKeywords: [
      'What courses and fees does [College Name] offer?',
      'How to get admission in [College Name]?',
      'What is the placement record of [College Name]?',
    ],
    searchIntent: ['informational', 'commercial', 'local'],
    targetAudience: 'High-intent applicants evaluating a specific institution before applying',
    semanticEntities: ['CollegeOrUniversity', 'Course', 'EducationalOccupationalProgram', 'PostalAddress', 'FAQPage'],
    internalLinkTargets: ['/colleges', '/colleges?state=Uttar%20Pradesh&city=[City]', '/free-counselling?college=[slug]'],
    proposedNotes: 'Unique dynamic template preventing title/description duplication across all 17+ college profiles.',
  },
  freeCounselling: {
    routeKey: 'freeCounselling',
    urlPattern: '/free-counselling',
    parentPage: '/',
    primaryKeyword: 'free college admission counselling Uttar Pradesh',
    secondaryKeywords: [
      '1-on-1 admission guidance Noida Greater Noida',
      'MMT Education counselling booking',
    ],
    longTailKeywords: ['free B.Tech and Law admission counselling Greater Noida Noida'],
    questionKeywords: ['How does MMT Education free admission counselling work?'],
    searchIntent: ['transactional'],
    targetAudience: 'Registered prospective students booking 1-on-1 admission guidance',
    semanticEntities: ['MMT Education Counselling', 'Admission Support', 'Shortlisting'],
    internalLinkTargets: ['/', '/colleges'],
    proposedNotes: 'Protected conversion workflow (noindex by design to protect authenticated session state).',
  },
};
