export interface ContentCluster {
  clusterId: string;
  pillarTitle: string;
  pillarHref: string;
  description: string;
  supportingTopics: Array<{
    title: string;
    intent: string;
    targetHref: string;
  }>;
}

export const CONTENT_CLUSTERS: ContentCluster[] = [
  {
    clusterId: 'delhi-ncr-premier-hub',
    pillarTitle: 'Best Colleges Across Delhi NCR (Delhi, Haryana NCR & UP NCR)',
    pillarHref: '/colleges?region=delhi-ncr',
    description:
      'Regional pillar directory uniting 33 verified institutions across New Delhi, Noida, Greater Noida, Ghaziabad, Gurugram, Faridabad, and Sonipat with direct comparison tools.',
    supportingTopics: [
      {
        title: 'Best Colleges in Delhi (IIT Delhi, DTU, NSUT, IIIT-D, NIT Delhi, NLU Delhi)',
        intent: 'Top central & state government institutions via JEE Main, CLAT, AILET, CUET',
        targetHref: '/colleges?state=Delhi',
      },
      {
        title: 'Colleges in Haryana NCR (MDI Gurgaon, Ashoka, O.P. Jindal, YMCA Faridabad)',
        intent: 'Leading MBA, Liberal Arts, Law & Engineering campuses in Gurugram, Sonipat & Faridabad',
        targetHref: '/colleges?state=Haryana',
      },
      {
        title: 'Compare Up to 4 Colleges Side by Side',
        intent: 'Commercial decision tool comparing fees, placements, accreditations & courses',
        targetHref: '/compare',
      },
    ],
  },
  {
    clusterId: 'up-engineering-btech',
    pillarTitle: 'Engineering & B.Tech Colleges in Noida, Greater Noida & Ghaziabad',
    pillarHref: '/colleges?state=Uttar%20Pradesh&stream=Engineering',
    description:
      'Comprehensive directory covering verified B.Tech institutions across Noida, Greater Noida, and Ghaziabad, comparing CSE, AI/ML, Data Science, ECE, JEE Main/UPTAC admissions, annual tuition fees, and placements.',
    supportingTopics: [
      {
        title: 'Jaypee Institute of Information Technology (JIIT), Noida',
        intent: 'Deemed University B.Tech profile, NIRF rankings & placements',
        targetHref: '/colleges/jaypee-institute-of-information-technology-noida',
      },
      {
        title: 'JSSATE Noida, JSS University & KIET Ghaziabad',
        intent: 'Private Engineering & Deemed University comparison across Noida and Ghaziabad',
        targetHref: '/colleges/jss-academy-of-technical-education-noida',
      },
      {
        title: 'Amity University, Noida — B.Tech Programs',
        intent: 'Multi-disciplinary private university Engineering overview',
        targetHref: '/colleges/amity-university-noida',
      },
      {
        title: 'Engineering Colleges in Greater Noida (GLA, GIIT, PCCS, SITM, NIU)',
        intent: 'City-level Engineering discovery for Knowledge Park campuses',
        targetHref: '/colleges?state=Uttar%20Pradesh&city=Greater%20Noida&stream=Engineering',
      },
    ],
  },
  {
    clusterId: 'ncr-management-mba',
    pillarTitle: 'Top Management, MBA & PGDM Institutes in Delhi NCR',
    pillarHref: '/colleges?region=delhi-ncr&stream=Management',
    description:
      'Compare premier business schools and management universities across Gurgaon, New Delhi, Ghaziabad, Noida, and Greater Noida by CAT/XAT eligibility, total program fee, and placement outcomes.',
    supportingTopics: [
      {
        title: 'MDI Gurgaon',
        intent: 'Top-ranked private management institute PGDM & placements',
        targetHref: '/colleges/mdi-gurgaon',
      },
      {
        title: 'IIFT Delhi',
        intent: 'Deemed university MBA International Business details & admissions',
        targetHref: '/colleges/iift-delhi',
      },
      {
        title: 'IMT Ghaziabad',
        intent: 'Premier Ghaziabad PGDM institute fees & placement comparison',
        targetHref: '/colleges/imt-ghaziabad',
      },
    ],
  },
  {
    clusterId: 'up-ncr-law-colleges',
    pillarTitle: 'BCI-Approved Law Colleges in Delhi NCR & Uttar Pradesh',
    pillarHref: '/colleges?state=Uttar%20Pradesh&stream=Law',
    description:
      'Bar Council of India recognized 5-year integrated B.A. LL.B., B.B.A. LL.B., 3-year LL.B., and LL.M. institutions across New Delhi, Sonipat, Greater Noida, and Noida.',
    supportingTopics: [
      {
        title: 'National Law University (NLU Delhi)',
        intent: 'National law university AILET eligibility, programs & rankings',
        targetHref: '/colleges/national-law-university-delhi',
      },
      {
        title: 'O.P. Jindal Global University, Sonipat',
        intent: 'Global law school integrated degrees & campus details',
        targetHref: '/colleges/op-jindal-global-university-sonipat',
      },
      {
        title: 'Lloyd Law College & Bennett University School of Law',
        intent: 'Dedicated Greater Noida law colleges, CLAT/LET admissions & fees',
        targetHref: '/colleges/lloyd-law-college-greater-noida',
      },
      {
        title: 'Amity Law School & Galgotias School of Law',
        intent: 'Comparing Noida and Greater Noida university law faculties',
        targetHref: '/colleges/amity-law-school-amity-university-noida',
      },
    ],
  },
  {
    clusterId: 'city-guides-ncr-up',
    pillarTitle: 'City Discovery Silos & Editorial Student Guides',
    pillarHref: '/blog',
    description:
      'Location hubs and in-depth student articles comparing fees vs placements, post-12th courses, private vs government universities, and shortlisting workflows.',
    supportingTopics: [
      {
        title: 'Education Blog & Admission Guides',
        intent: 'In-depth guides for Greater Noida, Noida, Delhi NCR & UP college selection',
        targetHref: '/blog',
      },
      {
        title: 'Verified Colleges in Noida',
        intent: 'Local city directory for Noida campuses',
        targetHref: '/colleges?state=Uttar%20Pradesh&city=Noida',
      },
      {
        title: 'Verified Colleges in Greater Noida',
        intent: 'Local city directory for Greater Noida campuses',
        targetHref: '/colleges?state=Uttar%20Pradesh&city=Greater%20Noida',
      },
      {
        title: '1-on-1 Free Admission Counselling',
        intent: 'Student shortlisting & admission roadmap assistance',
        targetHref: '/free-counselling',
      },
    ],
  },
];
