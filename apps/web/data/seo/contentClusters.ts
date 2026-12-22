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
    clusterId: 'up-engineering-btech',
    pillarTitle: 'Engineering & B.Tech Colleges in Noida & Greater Noida',
    pillarHref: '/colleges?state=Uttar%20Pradesh&stream=Engineering',
    description:
      'Comprehensive directory covering 12 verified B.Tech institutions in Gautam Budh Nagar (Noida & Greater Noida), comparing CSE, AI/ML, Data Science, ECE, JEE Main/UPTAC admissions, annual tuition fees, and placements.',
    supportingTopics: [
      {
        title: 'Jaypee Institute of Information Technology (JIIT), Noida',
        intent: 'Deemed University B.Tech profile, NIRF rankings & placements',
        targetHref: '/colleges/jaypee-institute-of-information-technology-noida',
      },
      {
        title: 'JSS Academy of Technical Education (JSSATE) & JSS University, Noida',
        intent: 'Private Engineering & University comparison in Sector 62 Noida',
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
    clusterId: 'up-law-colleges',
    pillarTitle: 'Law Schools in Noida & Greater Noida, Uttar Pradesh',
    pillarHref: '/colleges?state=Uttar%20Pradesh&stream=Law',
    description:
      'BCI-recognized 5-year integrated B.A. LL.B., B.B.A. LL.B., 3-year LL.B., and LL.M. institutions across Greater Noida and Noida.',
    supportingTopics: [
      {
        title: 'Lloyd Law College, Greater Noida',
        intent: 'Dedicated Law College programs, CLAT/LET admissions & fees',
        targetHref: '/colleges/lloyd-law-college-greater-noida',
      },
      {
        title: 'School of Law, Bennett University, Greater Noida',
        intent: 'Times Group university law school fees, eligibility & placements',
        targetHref: '/colleges/school-of-law-bennett-university-greater-noida',
      },
      {
        title: 'Amity Law School, Amity University, Noida',
        intent: 'Noida law school integrated degrees & campus details',
        targetHref: '/colleges/amity-law-school-amity-university-noida',
      },
      {
        title: 'School of Law, Galgotias University & NIU Greater Noida',
        intent: 'Comparing Greater Noida university law faculties',
        targetHref: '/colleges/school-of-law-galgotias-university-greater-noida',
      },
    ],
  },
  {
    clusterId: 'city-guides-ncr-up',
    pillarTitle: 'City Discovery Silos: Noida vs. Greater Noida Campuses',
    pillarHref: '/colleges',
    description:
      'Location-focused navigation hubs connecting students to verified institutions, fee filters, and admission support in Noida and Greater Noida.',
    supportingTopics: [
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
