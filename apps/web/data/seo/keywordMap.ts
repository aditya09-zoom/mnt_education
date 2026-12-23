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
    primaryKeyword: 'best college in Uttar Pradesh and Delhi NCR',
    secondaryKeywords: [
      'best colleges in India',
      'MMT Education CampusGuide',
      'top colleges in Delhi NCR and UP',
      'college discovery platform Uttar Pradesh',
      'compare college fees courses placements',
      'admission guidance Noida Greater Noida Delhi',
    ],
    longTailKeywords: [
      'find best college in Noida Greater Noida and Delhi NCR after 12th',
      'compare best colleges in Delhi NCR by fees and average placements',
      'free college admission counselling Uttar Pradesh and Delhi NCR',
    ],
    questionKeywords: [
      'Which colleges are best in Delhi NCR and Uttar Pradesh?',
      'How to compare college fees and placements in Delhi NCR?',
      'How to fill counselling choices for B.Tech, MBA, and Law?',
    ],
    searchIntent: ['navigational', 'informational', 'commercial'],
    targetAudience:
      '12th-grade students, entrance exam aspirants (JEE Main, CLAT, CUET, NEET, CAT, XAT), and parents across North India',
    semanticEntities: [
      'MMT Education',
      'CampusGuide',
      'Uttar Pradesh',
      'Delhi NCR',
      'Noida',
      'Greater Noida',
      'New Delhi',
      'Gurugram',
      'Ghaziabad',
    ],
    internalLinkTargets: [
      '/colleges',
      '/colleges?region=delhi-ncr',
      '/compare',
      '/colleges?state=Uttar%20Pradesh&stream=Engineering',
      '/colleges?state=Uttar%20Pradesh&stream=Law',
      '/free-counselling',
    ],
    proposedNotes:
      'Primary brand & broad multi-stream discovery page connecting UP, Delhi NCR, Compare, and Counselling.',
  },
  collegesHub: {
    routeKey: 'collegesHub',
    urlPattern: '/colleges',
    parentPage: '/',
    primaryKeyword: 'best colleges in Uttar Pradesh',
    secondaryKeywords: [
      'colleges in Uttar Pradesh',
      'best college in Noida and Greater Noida',
      'top universities and institutes in UP',
      'explore colleges UP fees placements',
      'Uttar Pradesh college directory',
    ],
    longTailKeywords: [
      'best accredited colleges in Uttar Pradesh with annual fee structure',
      'compare Greater Noida, Noida, and Ghaziabad colleges side by side',
      'NAAC A+ and NIRF ranked colleges in Uttar Pradesh',
    ],
    questionKeywords: [
      'How can I find the best colleges in Uttar Pradesh?',
      'Which cities in Uttar Pradesh and Delhi NCR are covered by MMT Education?',
      'Where can I check verified college placements and fee details?',
    ],
    searchIntent: ['commercial', 'informational', 'local'],
    targetAudience: 'Students researching accredited institutions across Uttar Pradesh',
    semanticEntities: [
      'Uttar Pradesh Higher Education',
      'Greater Noida',
      'Noida',
      'Ghaziabad',
      'UGC',
      'AICTE',
      'NAAC',
      'BCI',
    ],
    internalLinkTargets: [
      '/',
      '/colleges?region=delhi-ncr',
      '/compare',
      '/colleges?state=Uttar%20Pradesh&stream=Engineering',
      '/colleges?state=Uttar%20Pradesh&stream=Law',
      '/colleges?state=Uttar%20Pradesh&city=Greater%20Noida',
      '/colleges?state=Uttar%20Pradesh&city=Noida',
      '/free-counselling',
    ],
    proposedNotes: 'Parent pillar hub for the Uttar Pradesh college directory silo.',
  },
  delhiNcrHub: {
    routeKey: 'delhiNcrHub',
    urlPattern: '/colleges?region=delhi-ncr',
    parentPage: '/colleges',
    primaryKeyword: 'best colleges in Delhi NCR',
    secondaryKeywords: [
      'top colleges in Delhi NCR',
      'best government and private universities in Delhi NCR',
      'Delhi Noida Greater Noida Gurgaon Ghaziabad Sonipat colleges',
      'NIRF ranked colleges in Delhi NCR',
    ],
    longTailKeywords: [
      'best engineering management and law colleges in Delhi NCR with fees and placements',
      'top NIRF ranked universities in Delhi, Gurgaon, Noida, and Sonipat',
    ],
    questionKeywords: [
      'Which are the best colleges in Delhi NCR across Engineering, MBA, and Law?',
      'How do fees and placements compare between Delhi, Noida, and Gurugram colleges?',
    ],
    searchIntent: ['commercial', 'local'],
    targetAudience:
      'Students targeting National Capital Region campuses across Delhi, UP NCR, and Haryana NCR',
    semanticEntities: [
      'Delhi NCR',
      'IIT Delhi',
      'DTU',
      'NSUT',
      'IIIT Delhi',
      'NLU Delhi',
      'MDI Gurgaon',
      'Ashoka University',
      'JIIT Noida',
    ],
    internalLinkTargets: [
      '/colleges',
      '/compare',
      '/colleges?state=Delhi',
      '/colleges?state=Haryana',
      '/colleges?state=Uttar%20Pradesh',
      '/free-counselling',
    ],
    proposedNotes: 'Regional NCR silo uniting Delhi, Haryana NCR, and UP NCR campuses.',
  },
  compareColleges: {
    routeKey: 'compareColleges',
    urlPattern: '/compare',
    parentPage: '/colleges',
    primaryKeyword: 'compare colleges side by side India',
    secondaryKeywords: [
      'college comparison tool fees placements',
      'compare B.Tech colleges in Delhi NCR',
      'compare college fees vs average package ROI',
      'compare Noida vs Greater Noida colleges',
    ],
    longTailKeywords: [
      'side by side comparison of college fees, courses, rankings, and placements',
      'compare up to 4 colleges in Uttar Pradesh and Delhi NCR',
    ],
    questionKeywords: [
      'How to compare college fees, placements, and accreditations side by side?',
      'Which parameters matter most when comparing two colleges?',
    ],
    searchIntent: ['commercial', 'transactional'],
    targetAudience: 'High-intent applicants shortlisting between 2–4 target colleges before counselling',
    semanticEntities: ['Annual Tuition Fees', 'Average Package', 'Highest Package', 'NAAC Grade', 'NIRF Rank', 'Hostel Facility'],
    internalLinkTargets: ['/colleges', '/colleges?region=delhi-ncr', '/profile/wishlist', '/free-counselling'],
    proposedNotes: 'Dedicated commercial decision & comparison utility page.',
  },
  engineeringUP: {
    routeKey: 'engineeringUP',
    urlPattern: '/colleges?state=Uttar%20Pradesh&stream=Engineering',
    parentPage: '/colleges',
    primaryKeyword: 'best engineering and B.Tech colleges in Noida Greater Noida Uttar Pradesh',
    secondaryKeywords: [
      'best B.Tech colleges in Uttar Pradesh',
      'engineering colleges in Gautam Budh Nagar',
      'JEE Main UPTAC B.Tech colleges Noida',
      'top computer science engineering colleges in Noida',
      'B.Tech CSE AI ML fees Noida Greater Noida',
    ],
    longTailKeywords: [
      'best private B.Tech colleges in Noida and Greater Noida with placements',
      'B.Tech Computer Science annual fees and highest package in Noida colleges',
      'direct admission B.Tech colleges in Greater Noida Knowledge Park',
    ],
    questionKeywords: [
      'Which are the best B.Tech colleges in Noida and Greater Noida?',
      'What are the B.Tech fees and average placements in Noida?',
      'Which entrance exams are accepted for Engineering in Uttar Pradesh?',
    ],
    searchIntent: ['commercial', 'local'],
    targetAudience: 'JEE Main & UPTAC B.Tech aspirants evaluating Engineering campuses in Noida/Greater Noida/Ghaziabad',
    semanticEntities: ['B.Tech', 'JEE Main', 'UPTAC', 'Computer Science and Engineering', 'AI & ML', 'Noida', 'Greater Noida', 'Ghaziabad'],
    internalLinkTargets: [
      '/colleges',
      '/compare',
      '/colleges/jaypee-institute-of-information-technology-noida',
      '/colleges/amity-university-noida',
      '/colleges/jss-academy-of-technical-education-noida',
      '/colleges/kiet-group-of-institutions-ghaziabad',
      '/free-counselling?stream=Engineering',
    ],
    proposedNotes: 'Primary commercial silo landing view for Engineering / B.Tech in UP.',
  },
  engineeringDelhiNCR: {
    routeKey: 'engineeringDelhiNCR',
    urlPattern: '/colleges?region=delhi-ncr&stream=Engineering',
    parentPage: '/colleges?region=delhi-ncr',
    primaryKeyword: 'best engineering colleges in Delhi NCR',
    secondaryKeywords: [
      'top B.Tech colleges in Delhi NCR',
      'government engineering colleges in Delhi JEE Main',
      'JAC Delhi counselling B.Tech colleges IIT DTU NSUT IIITD NITD',
    ],
    longTailKeywords: [
      'top government and private B.Tech colleges in Delhi NCR with NIRF ranking and fees',
    ],
    questionKeywords: [
      'Which B.Tech colleges in Delhi accept JEE Main through JAC Delhi?',
      'What is the average placement package of DTU, NSUT, IIIT Delhi, and JIIT Noida?',
    ],
    searchIntent: ['commercial', 'local'],
    targetAudience: 'JEE Main and JEE Advanced aspirants targeting Delhi NCR engineering universities',
    semanticEntities: ['IIT Delhi', 'DTU', 'NSUT', 'IIIT Delhi', 'NIT Delhi', 'JAC Delhi', 'JEE Main', 'JEE Advanced'],
    internalLinkTargets: [
      '/colleges?region=delhi-ncr',
      '/compare',
      '/colleges/iit-delhi',
      '/colleges/delhi-technological-university-delhi',
      '/colleges/netaji-subhas-university-of-technology-dwarka',
      '/colleges/iiit-delhi',
    ],
    proposedNotes: 'High-intent regional Engineering discovery view.',
  },
  managementNCR: {
    routeKey: 'managementNCR',
    urlPattern: '/colleges?region=delhi-ncr&stream=Management',
    parentPage: '/colleges?region=delhi-ncr',
    primaryKeyword: 'best MBA and PGDM colleges in Delhi NCR',
    secondaryKeywords: [
      'top MBA institutes in Gurgaon Ghaziabad Delhi Noida',
      'CAT XAT MBA colleges Delhi NCR',
      'best BBA colleges in Noida and Greater Noida',
    ],
    longTailKeywords: [
      'top MBA PGDM colleges in Delhi NCR with fees and placement packages MDI IIFT IMT',
    ],
    questionKeywords: [
      'Which are the best MBA and PGDM institutes in Delhi NCR?',
      'Which entrance exams are accepted by MDI Gurgaon, IIFT Delhi, and IMT Ghaziabad?',
    ],
    searchIntent: ['commercial', 'local'],
    targetAudience: 'CAT, XAT, CMAT, CUET-UG aspirants targeting MBA, PGDM, and BBA programs',
    semanticEntities: ['MDI Gurgaon', 'IIFT Delhi', 'IMT Ghaziabad', 'MBA', 'PGDM', 'CAT', 'XAT'],
    internalLinkTargets: [
      '/colleges?region=delhi-ncr',
      '/compare',
      '/colleges/mdi-gurgaon',
      '/colleges/iift-delhi',
      '/colleges/imt-ghaziabad',
    ],
    proposedNotes: 'Dedicated Management/MBA/BBA regional silo.',
  },
  lawUP: {
    routeKey: 'lawUP',
    urlPattern: '/colleges?state=Uttar%20Pradesh&stream=Law',
    parentPage: '/colleges',
    primaryKeyword: 'best law colleges in Uttar Pradesh Noida Greater Noida',
    secondaryKeywords: [
      'BA LLB colleges in Greater Noida and Noida',
      'BCI approved law schools Uttar Pradesh',
      'CLAT CUET AILET law colleges Delhi NCR',
      'best law college in Delhi NCR',
    ],
    longTailKeywords: [
      'top 5 year integrated BA LLB and BBA LLB colleges in Noida Greater Noida',
      'LLM programs and law college fees in Greater Noida and Delhi NCR',
    ],
    questionKeywords: [
      'Which law colleges in Greater Noida and Delhi NCR accept CLAT and AILET scores?',
      'Are Noida and Greater Noida law schools approved by BCI?',
    ],
    searchIntent: ['commercial', 'local'],
    targetAudience: 'CLAT, CUET-UG/PG & AILET law aspirants targeting BA LL.B, BBA LL.B, LL.B, and LL.M',
    semanticEntities: ['Bar Council of India (BCI)', 'BA LL.B', 'BBA LL.B', 'LL.M', 'CLAT', 'AILET', 'NLU Delhi', 'Lloyd Law College', 'O.P. Jindal Global University'],
    internalLinkTargets: [
      '/colleges',
      '/compare',
      '/colleges/lloyd-law-college-greater-noida',
      '/colleges/amity-law-school-amity-university-noida',
      '/colleges/school-of-law-bennett-university-greater-noida',
      '/colleges/school-of-law-galgotias-university-greater-noida',
      '/colleges/national-law-university-delhi',
      '/free-counselling?stream=Law',
    ],
    proposedNotes: 'Primary commercial silo landing view for Law.',
  },
  cityDelhi: {
    routeKey: 'cityDelhi',
    urlPattern: '/colleges?state=Delhi',
    parentPage: '/colleges?region=delhi-ncr',
    primaryKeyword: 'best colleges in Delhi New Delhi',
    secondaryKeywords: [
      'top government colleges in Delhi',
      'universities in New Delhi Dwarka Okhla Narela',
      'DTU NSUT IIT Delhi Jamia GGSIPU NLU Delhi',
    ],
    longTailKeywords: [
      'best government engineering law and management colleges in Delhi with fees and placements',
    ],
    questionKeywords: [
      'Which top central and state universities are located in New Delhi?',
    ],
    searchIntent: ['local', 'commercial'],
    targetAudience: 'Students specifically filtering verified universities located in Delhi / New Delhi',
    semanticEntities: ['New Delhi', 'Dwarka', 'IIT Delhi', 'DTU', 'NSUT', 'IIIT Delhi', 'Jamia Millia Islamia', 'GGSIPU', 'NLU Delhi'],
    internalLinkTargets: ['/colleges?region=delhi-ncr', '/compare', '/free-counselling'],
    proposedNotes: 'Local state/city silo hub for Delhi.',
  },
  cityGurugram: {
    routeKey: 'cityGurugram',
    urlPattern: '/colleges?state=Haryana&city=Gurugram',
    parentPage: '/colleges?region=delhi-ncr',
    primaryKeyword: 'best colleges in Gurugram Gurgaon Haryana',
    secondaryKeywords: [
      'top MBA and B.Tech colleges in Gurgaon',
      'MDI Gurgaon and The NorthCap University Gurugram',
    ],
    longTailKeywords: [
      'best management and engineering colleges in Gurugram Haryana NCR with fees',
    ],
    questionKeywords: [
      'Which top verified colleges are located in Gurugram, Haryana?',
    ],
    searchIntent: ['local', 'commercial'],
    targetAudience: 'Students exploring Gurugram / Gurgaon NCR campuses',
    semanticEntities: ['Gurugram', 'Gurgaon', 'Haryana NCR', 'MDI Gurgaon', 'NorthCap University'],
    internalLinkTargets: ['/colleges?state=Haryana', '/colleges?region=delhi-ncr', '/compare'],
    proposedNotes: 'Local city silo hub for Gurugram.',
  },
  cityNoida: {
    routeKey: 'cityNoida',
    urlPattern: '/colleges?state=Uttar%20Pradesh&city=Noida',
    parentPage: '/colleges',
    primaryKeyword: 'best colleges in Noida Uttar Pradesh',
    secondaryKeywords: [
      'top universities and institutes in Noida',
      'Noida Sector 62 and Sector 125 colleges',
      'Noida B.Tech, BBA, BCA, and Law colleges',
    ],
    longTailKeywords: [
      'best accredited colleges in Noida with fee structure and placements',
    ],
    questionKeywords: [
      'Which verified colleges are located in Noida, Uttar Pradesh?',
    ],
    searchIntent: ['local', 'commercial'],
    targetAudience: 'Students specifically filtering campuses located in Noida',
    semanticEntities: ['Noida', 'Gautam Budh Nagar', 'Uttar Pradesh', 'JIIT', 'Amity University', 'JSSATE', 'JSS University'],
    internalLinkTargets: ['/colleges', '/colleges?state=Uttar%20Pradesh&city=Greater%20Noida', '/compare', '/free-counselling?city=Noida'],
    proposedNotes: 'Local city silo hub for Noida.',
  },
  cityGreaterNoida: {
    routeKey: 'cityGreaterNoida',
    urlPattern: '/colleges?state=Uttar%20Pradesh&city=Greater%20Noida',
    parentPage: '/colleges',
    primaryKeyword: 'best colleges in Greater Noida Uttar Pradesh',
    secondaryKeywords: [
      'Knowledge Park colleges Greater Noida',
      'Greater Noida B.Tech, MBA, BCA, and Law institutes',
    ],
    longTailKeywords: [
      'top B.Tech and Law colleges in Knowledge Park Greater Noida with fees and hostels',
    ],
    questionKeywords: [
      'Which verified colleges are located in Greater Noida, Uttar Pradesh?',
    ],
    searchIntent: ['local', 'commercial'],
    targetAudience: 'Students specifically filtering campuses located in Greater Noida',
    semanticEntities: ['Greater Noida', 'Knowledge Park', 'Gautam Budh Nagar', 'Bennett University', 'Galgotias University', 'Lloyd Law College'],
    internalLinkTargets: ['/colleges', '/colleges?state=Uttar%20Pradesh&city=Noida', '/compare', '/free-counselling?city=Greater%20Noida'],
    proposedNotes: 'Local city silo hub for Greater Noida.',
  },
  cityGhaziabad: {
    routeKey: 'cityGhaziabad',
    urlPattern: '/colleges?state=Uttar%20Pradesh&city=Ghaziabad',
    parentPage: '/colleges',
    primaryKeyword: 'best colleges in Ghaziabad Uttar Pradesh',
    secondaryKeywords: [
      'top B.Tech and MBA PGDM colleges in Ghaziabad',
      'IMT Ghaziabad and KIET Group of Institutions',
    ],
    longTailKeywords: [
      'best management and engineering colleges in Ghaziabad Delhi NCR',
    ],
    questionKeywords: [
      'Which verified colleges are located in Ghaziabad?',
    ],
    searchIntent: ['local', 'commercial'],
    targetAudience: 'Students exploring Ghaziabad campuses in UP NCR',
    semanticEntities: ['Ghaziabad', 'Delhi NCR', 'IMT Ghaziabad', 'KIET University'],
    internalLinkTargets: ['/colleges?region=delhi-ncr', '/colleges', '/compare'],
    proposedNotes: 'Local city silo hub for Ghaziabad.',
  },
  collegeDetail: {
    routeKey: 'collegeDetail',
    urlPattern: '/colleges/[slug]',
    parentPage: '/colleges',
    primaryKeyword: '[College Name] courses fees admissions placements',
    secondaryKeywords: [
      '[College Name] [City] annual fees',
      '[College Name] eligibility cutoffs and entrance exams',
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
    targetAudience: 'High-intent applicants evaluating a specific institution before applying or comparing',
    semanticEntities: ['CollegeOrUniversity', 'Course', 'EducationalOccupationalProgram', 'PostalAddress', 'FAQPage'],
    internalLinkTargets: ['/colleges', '/compare', '/colleges?region=delhi-ncr', '/free-counselling?college=[slug]'],
    proposedNotes: 'Unique dynamic template preventing title/description duplication across all 33+ college profiles.',
  },
  freeCounselling: {
    routeKey: 'freeCounselling',
    urlPattern: '/free-counselling',
    parentPage: '/',
    primaryKeyword: 'free college admission counselling Uttar Pradesh Delhi NCR',
    secondaryKeywords: [
      '1-on-1 admission guidance Noida Greater Noida Delhi',
      'MMT Education counselling booking',
    ],
    longTailKeywords: ['free B.Tech MBA and Law admission counselling Delhi NCR Noida'],
    questionKeywords: ['How does MMT Education free admission counselling work?'],
    searchIntent: ['transactional'],
    targetAudience: 'Registered prospective students booking 1-on-1 admission guidance',
    semanticEntities: ['MMT Education Counselling', 'Admission Support', 'Shortlisting'],
    internalLinkTargets: ['/', '/colleges', '/compare'],
    proposedNotes: 'Protected conversion workflow (noindex by design to safeguard authenticated session state).',
  },
  blogHub: {
    routeKey: 'blogHub',
    urlPattern: '/blog',
    parentPage: '/',
    primaryKeyword: 'best college guides and education blog Delhi NCR Uttar Pradesh',
    secondaryKeywords: [
      'best colleges in Greater Noida guide',
      'B.Tech MBA BCA BBA admission guides 2026 2027',
      'how to choose best college after 12th',
      'college fees vs placement comparison India',
    ],
    longTailKeywords: [
      'Greater Noida and Delhi NCR college fees placement and admission process guides',
      'private vs government engineering colleges in India comparison',
    ],
    questionKeywords: [
      'How to choose the best college after 12th in Delhi NCR and Uttar Pradesh?',
    ],
    searchIntent: ['informational', 'commercial'],
    targetAudience: 'Students and parents researching admissions, courses, and career paths across NCR & UP',
    semanticEntities: ['MMT Education Blog', 'College Guides', 'Admissions', 'Engineering', 'Management', 'Career Guidance'],
    internalLinkTargets: ['/', '/colleges', '/colleges?region=delhi-ncr', '/compare', '/free-counselling'],
    proposedNotes: 'Footer-linked editorial blog hub supporting commercial college discovery silos.',
  },
  legalPages: {
    routeKey: 'legalPages',
    urlPattern: '/terms-and-conditions | /privacy-policy | /grievance-redressal',
    parentPage: '/',
    primaryKeyword: 'MMT Education privacy policy terms grievance redressal',
    secondaryKeywords: ['CampusGuide privacy policy', 'MMT Education terms and conditions'],
    longTailKeywords: ['MMT Education student data protection and grievance portal'],
    questionKeywords: ['How can students report college data inaccuracies or request data deletion?'],
    searchIntent: ['navigational', 'informational'],
    targetAudience: 'Visitors, students, parents, and partner institutions',
    semanticEntities: ['MMT Education', 'Privacy Policy', 'Terms and Conditions', 'Grievance Redressal'],
    internalLinkTargets: ['/', '/sitemap.xml'],
    proposedNotes: 'Indexable governance and compliance pages linked from dark bottom footer row.',
  },
};
