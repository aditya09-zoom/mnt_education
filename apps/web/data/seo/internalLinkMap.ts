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
    description: 'Compare published colleges across Noida and Greater Noida.',
    category: 'Hub',
  },
  {
    label: 'B.Tech & Engineering Colleges in UP',
    href: '/colleges?state=Uttar%20Pradesh&stream=Engineering',
    description: 'Compare 12 published B.Tech institutions in Noida and Greater Noida.',
    category: 'Stream',
  },
  {
    label: 'Law Colleges in Uttar Pradesh',
    href: '/colleges?state=Uttar%20Pradesh&stream=Law',
    description: 'Explore B.A. LL.B., B.B.A. LL.B., LL.B., and LL.M. programs.',
    category: 'Stream',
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
    label: 'Free Admission Counselling',
    href: '/free-counselling',
    description: 'Book a free 1-on-1 college shortlisting session with MMT Education.',
    category: 'Conversion',
  },
];
