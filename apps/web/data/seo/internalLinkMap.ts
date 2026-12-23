export interface SiloLinkNode {
  label: string;
  href: string;
  description: string;
  category: 'Hub' | 'Stream' | 'City' | 'Conversion' | 'Legal';
}

export const SITE_SILO_HUBS: SiloLinkNode[] = [
  {
    label: 'Uttar Pradesh College Directory',
    href: '/colleges',
    description: 'Explore published colleges across Noida, Greater Noida, and Ghaziabad.',
    category: 'Hub',
  },
  {
    label: 'Delhi NCR College Directory',
    href: '/colleges?region=delhi-ncr',
    description: 'Discover 33 verified institutions across Delhi, Haryana NCR, and UP NCR.',
    category: 'Hub',
  },
  {
    label: 'Compare Colleges Side by Side',
    href: '/compare',
    description: 'Compare up to 4 colleges across fees, placements, rankings, and facilities.',
    category: 'Hub',
  },
  {
    label: 'B.Tech & Engineering Colleges in UP',
    href: '/colleges?state=Uttar%20Pradesh&stream=Engineering',
    description: 'Compare verified B.Tech institutions across Noida, Greater Noida, and Ghaziabad.',
    category: 'Stream',
  },
  {
    label: 'Engineering Colleges in Delhi NCR',
    href: '/colleges?region=delhi-ncr&stream=Engineering',
    description: 'Explore IIT Delhi, DTU, NSUT, IIIT-D, NIT Delhi, JIIT, and private campuses.',
    category: 'Stream',
  },
  {
    label: 'MBA & Management Colleges in Delhi NCR',
    href: '/colleges?region=delhi-ncr&stream=Management',
    description: 'Compare MDI Gurgaon, IIFT Delhi, IMT Ghaziabad, and top B-schools.',
    category: 'Stream',
  },
  {
    label: 'Law Colleges in Uttar Pradesh & NCR',
    href: '/colleges?state=Uttar%20Pradesh&stream=Law',
    description: 'Explore B.A. LL.B., B.B.A. LL.B., LL.B., and LL.M. programs.',
    category: 'Stream',
  },
  {
    label: 'Colleges in New Delhi',
    href: '/colleges?state=Delhi',
    description: 'Browse verified central and state universities located in Delhi.',
    category: 'City',
  },
  {
    label: 'Colleges in Noida',
    href: '/colleges?state=Uttar%20Pradesh&city=Noida',
    description: 'Browse verified universities and institutes located in Noida.',
    category: 'City',
  },
  {
    label: 'Colleges in Greater Noida',
    href: '/colleges?state=Uttar%20Pradesh&city=Greater%20Noida',
    description: 'Browse verified Knowledge Park and Greater Noida campuses.',
    category: 'City',
  },
  {
    label: 'Education Blog & Student Guides',
    href: '/blog',
    description: 'Read admission checklists, fee vs placement comparisons, and career guides.',
    category: 'Hub',
  },
  {
    label: 'Free Admission Counselling',
    href: '/free-counselling',
    description: 'Book a free 1-on-1 college shortlisting session with MMT Education.',
    category: 'Conversion',
  },
];
