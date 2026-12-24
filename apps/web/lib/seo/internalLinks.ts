import { ALLOWED_STATE, DELHI_NCR_REGION, buildCollegesUrl } from '@/lib/colleges/filters';

export interface ContextualSeoLink {
  title: string;
  description: string;
  href: string;
  badge: string;
}

export function getCollegeDetailInternalLinks(params: {
  collegeName: string;
  collegeSlug: string;
  city?: string | null;
  state?: string | null;
  streams: string[];
}): ContextualSeoLink[] {
  const stateLabel = params.state || ALLOWED_STATE;
  const links: ContextualSeoLink[] = [
    {
      title: 'Compare Colleges Side by Side',
      description: `Compare ${params.collegeName} with up to 3 other colleges across annual fees, placements, rankings, and facilities.`,
      href: '/compare',
      badge: 'Compare Tool',
    },
    {
      title: 'Explore Colleges in Delhi NCR',
      description:
        'Compare verified institutions across Delhi, Noida, Greater Noida, Ghaziabad, Gurugram, Faridabad, and Sonipat.',
      href: buildCollegesUrl({ region: DELHI_NCR_REGION }),
      badge: 'Delhi NCR Hub',
    },
  ];

  if (params.city) {
    links.push({
      title: `Best Colleges in ${params.city}`,
      description: `Browse verified campuses and degree programs located in ${params.city}, ${stateLabel}.`,
      href: buildCollegesUrl({ state: stateLabel, city: params.city }),
      badge: 'City Guide',
    });
  } else {
    links.push({
      title: `Explore All Colleges in ${stateLabel}`,
      description: `Browse verified colleges, courses, annual fees, and placements in ${stateLabel}.`,
      href: stateLabel === ALLOWED_STATE ? '/colleges' : buildCollegesUrl({ state: stateLabel }),
      badge: 'State Hub',
    });
  }

  for (const stream of params.streams.slice(0, 1)) {
    links.push({
      title: `${stream} Colleges in ${stateLabel}`,
      description: `Compare top ${stream} colleges, entrance exams, and tuition structures in ${stateLabel}.`,
      href: buildCollegesUrl({ state: stateLabel, stream }),
      badge: 'Stream Silo',
    });
    if (stream.toLowerCase() === 'medical') {
      links.push({
        title: 'Medical Colleges in Delhi NCR',
        description:
          'Explore MBBS, MD/MS programs, NEET UG/PG cutoffs, and hospital facilities across Delhi, Noida, Greater Noida & NCR.',
        href: buildCollegesUrl({ region: DELHI_NCR_REGION, stream: 'Medical' }),
        badge: 'Medical NCR',
      });
    }
  }

  links.push({
    title: `Free Admission Counselling for ${params.collegeName}`,
    description: 'Get 1-on-1 guidance on eligibility, cutoffs, scholarships, and admission steps.',
    href: `/free-counselling?college=${encodeURIComponent(params.collegeSlug)}`,
    badge: 'Guidance',
  });

  return links.slice(0, 4);
}
