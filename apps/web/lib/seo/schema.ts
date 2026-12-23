import type { CollegeDetail, CollegeListItem } from '@/lib/colleges/types';
import {
  DEFAULT_OG_IMAGE_PATH,
  SITE_ALT_NAME,
  SITE_NAME,
  getSiteUrl,
  toAbsoluteMediaUrl,
  toCanonicalUrl,
} from './canonical';

export interface BreadcrumbSchemaNode {
  name: string;
  path?: string;
}

export interface FaqSchemaInput {
  question: string;
  answer: string;
}

export function buildOrganizationSchema() {
  const baseUrl = toCanonicalUrl('/');
  const logoUrl = toAbsoluteMediaUrl(DEFAULT_OG_IMAGE_PATH);

  return {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    '@id': `${baseUrl}#organization`,
    name: SITE_NAME,
    alternateName: [SITE_NAME, 'MNT Education', SITE_ALT_NAME],
    url: baseUrl,
    ...(logoUrl
      ? {
          logo: {
            '@type': 'ImageObject',
            url: logoUrl,
          },
        }
      : {}),
    description:
      'Independent college discovery and admission guidance platform helping students compare verified colleges, courses, annual fees, entrance exams, and placements across Uttar Pradesh and Delhi NCR.',
    areaServed: [
      { '@type': 'Country', name: 'India' },
      { '@type': 'AdministrativeArea', name: 'Delhi NCR' },
      { '@type': 'AdministrativeArea', name: 'Uttar Pradesh' },
      { '@type': 'AdministrativeArea', name: 'Delhi' },
      { '@type': 'AdministrativeArea', name: 'Haryana' },
      { '@type': 'City', name: 'New Delhi' },
      { '@type': 'City', name: 'Noida' },
      { '@type': 'City', name: 'Greater Noida' },
      { '@type': 'City', name: 'Ghaziabad' },
      { '@type': 'City', name: 'Gurugram' },
      { '@type': 'City', name: 'Faridabad' },
      { '@type': 'City', name: 'Sonipat' },
    ],
  };
}

export function buildWebSiteSchema() {
  const baseUrl = toCanonicalUrl('/');
  const searchBase = getSiteUrl();

  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${baseUrl}#website`,
    name: `${SITE_NAME} ${SITE_ALT_NAME}`,
    url: baseUrl,
    publisher: {
      '@id': `${baseUrl}#organization`,
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${searchBase}/colleges?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildWebPageSchema(params: {
  name: string;
  description: string;
  path: string;
  pageType?: 'WebPage' | 'CollectionPage';
}) {
  const baseUrl = toCanonicalUrl('/');
  const pageUrl = toCanonicalUrl(params.path);

  return {
    '@context': 'https://schema.org',
    '@type': params.pageType ?? 'WebPage',
    '@id': `${pageUrl}#webpage`,
    name: params.name,
    description: params.description,
    url: pageUrl,
    isPartOf: {
      '@id': `${baseUrl}#website`,
    },
    about: {
      '@id': `${baseUrl}#organization`,
    },
    inLanguage: 'en-IN',
  };
}

export function buildBreadcrumbSchema(items: BreadcrumbSchemaNode[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => {
      const node: Record<string, unknown> = {
        '@type': 'ListItem',
        position: idx + 1,
        name: item.name,
      };
      if (item.path) {
        node.item = toCanonicalUrl(item.path);
      }
      return node;
    }),
  };
}

export function buildFaqSchema(faqs: FaqSchemaInput[]) {
  const clean = faqs.filter((f) => f.question?.trim() && f.answer?.trim());
  if (clean.length === 0) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: clean.map((f) => ({
      '@type': 'Question',
      name: f.question.trim(),
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer.trim(),
      },
    })),
  };
}

export function buildCollegeCollectionSchema(params: {
  name: string;
  description: string;
  path: string;
  items: CollegeListItem[];
  total: number;
  page: number;
  limit: number;
}) {
  const baseUrl = toCanonicalUrl('/');
  const pageUrl = toCanonicalUrl(params.path);

  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${pageUrl}#collection`,
    name: params.name,
    description: params.description,
    url: pageUrl,
    isPartOf: {
      '@id': `${baseUrl}#website`,
    },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: params.total,
      itemListElement: params.items.map((item, idx) => ({
        '@type': 'ListItem',
        position: (params.page - 1) * params.limit + idx + 1,
        name: item.name,
        url: toCanonicalUrl(`/colleges/${item.slug}`),
      })),
    },
  };
}

export function buildCollegeDetailSchema(college: CollegeDetail) {
  const pageUrl = toCanonicalUrl(`/colleges/${college.slug}`);
  const logoUrl = toAbsoluteMediaUrl(college.logo_url);
  const coverUrl = toAbsoluteMediaUrl(college.cover_image_url);
  const hasVerifiedRating =
    college.rating.review_count > 0 && college.rating.average_rating != null;

  const courseEntries = college.courses.slice(0, 12).map((course) => {
    const courseNode: Record<string, unknown> = {
      '@type': 'Course',
      name: course.name,
      ...(course.stream ? { educationalLevel: course.stream } : {}),
      ...(course.duration ? { timeRequired: course.duration } : {}),
      provider: {
        '@type': 'CollegeOrUniversity',
        name: college.name,
        url: pageUrl,
      },
    };
    return courseNode;
  });

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'CollegeOrUniversity',
    '@id': `${pageUrl}#college`,
    name: college.name,
    url: pageUrl,
    ...(college.short_description ? { description: college.short_description } : {}),
    ...(college.official_website ? { sameAs: [college.official_website] } : {}),
    ...(logoUrl ? { logo: logoUrl } : {}),
    ...(coverUrl ? { image: coverUrl } : {}),
    ...(college.contact_phone ? { telephone: college.contact_phone } : {}),
    ...(college.contact_email ? { email: college.contact_email } : {}),
    ...(college.accreditation
      ? {
          award: college.accreditation,
        }
      : {}),
    ...(college.established_year
      ? { foundingDate: String(college.established_year) }
      : {}),
    ...(college.location
      ? {
          address: {
            '@type': 'PostalAddress',
            ...(college.location.full_address
              ? { streetAddress: college.location.full_address }
              : {}),
            addressLocality: college.location.city,
            addressRegion: college.location.state,
            ...(college.location.pin_code
              ? { postalCode: college.location.pin_code }
              : {}),
            addressCountry: college.location.country || 'India',
          },
          ...(college.location.latitude != null && college.location.longitude != null
            ? {
                geo: {
                  '@type': 'GeoCoordinates',
                  latitude: college.location.latitude,
                  longitude: college.location.longitude,
                },
              }
            : {}),
        }
      : {}),
    ...(courseEntries.length > 0
      ? {
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: `Programs Offered at ${college.name}`,
            itemListElement: courseEntries,
          },
        }
      : {}),
    ...(hasVerifiedRating
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: college.rating.average_rating,
            reviewCount: college.rating.review_count,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
  };

  return schema;
}

export function buildBlogPostingSchema(params: {
  title: string;
  description: string;
  slug: string;
  imageUrl?: string | null;
  authorName?: string | null;
  categoryName?: string | null;
  keywords?: string[];
  publishedAt?: string | null;
  updatedAt?: string | null;
}) {
  const baseUrl = toCanonicalUrl('/');
  const pageUrl = toCanonicalUrl(`/blog/${params.slug}`);
  const absImage = toAbsoluteMediaUrl(params.imageUrl || DEFAULT_OG_IMAGE_PATH);

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${pageUrl}#article`,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': pageUrl,
    },
    headline: params.title,
    description: params.description,
    url: pageUrl,
    ...(absImage ? { image: [absImage] } : {}),
    author: {
      '@type': 'Organization',
      name: params.authorName || SITE_NAME,
      url: baseUrl,
    },
    publisher: {
      '@id': `${baseUrl}#organization`,
    },
    ...(params.categoryName ? { articleSection: params.categoryName } : {}),
    ...(params.keywords && params.keywords.length > 0
      ? { keywords: params.keywords.join(', ') }
      : {}),
    ...(params.publishedAt ? { datePublished: params.publishedAt } : {}),
    ...(params.updatedAt || params.publishedAt
      ? { dateModified: params.updatedAt || params.publishedAt }
      : {}),
    inLanguage: 'en-IN',
  };
}
