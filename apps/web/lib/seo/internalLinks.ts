import { ALLOWED_STATE, buildCollegesUrl } from '@/lib/colleges/filters';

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
      title: `Explore All Colleges in ${stateLabel}`,
      description: 'Compare institutions, courses, annual fees, and verified placement packages.',
      href: '/colleges',
      badge: 'Parent Hub',
    },
  ];

  if (params.city) {
    links.push({
      title: `All Colleges in ${params.city}`,
      description: `Browse verified campuses and degree programs located in ${params.city}.`,
      href: buildCollegesUrl({ state: stateLabel, city: params.city }),
      badge: 'City Guide',
    });
  }

  for (const stream of params.streams.slice(0, 2)) {
    links.push({
      title: `${stream} Colleges in ${stateLabel}`,
      description: `Compare top ${stream} colleges, entrance exams, and tuition structures.`,
      href: buildCollegesUrl({ state: stateLabel, stream }),
      badge: 'Stream Silo',
    });
  }

  links.push({
    title: `Free Admission Counselling for ${params.collegeName}`,
    description: 'Get 1-on-1 guidance on eligibility, cutoffs, scholarships, and admission steps.',
    href: `/free-counselling?college=${encodeURIComponent(params.collegeSlug)}`,
    badge: 'Guidance',
  });

  return links.slice(0, 4);
}
