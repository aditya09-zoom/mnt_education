import type { MetadataRoute } from 'next';
import { getPublishedBlogSlugsForSitemap } from '@/lib/blogs/queries';
import { MANAGEMENT_STATES } from '@/lib/colleges/management';
import { getPublishedCollegeSlugsForSitemap } from '@/lib/colleges/queries';
import { toCanonicalUrl } from '@/lib/seo/canonical';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [colleges, blogs] = await Promise.all([
    getPublishedCollegeSlugsForSitemap(),
    getPublishedBlogSlugsForSitemap(),
  ]);
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: toCanonicalUrl('/'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: toCanonicalUrl('/colleges'),
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: toCanonicalUrl('/blog'),
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: toCanonicalUrl('/colleges?state=Uttar%20Pradesh'),
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.85,
    },
    {
      url: toCanonicalUrl('/colleges?state=Uttar%20Pradesh&stream=Engineering'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: toCanonicalUrl('/colleges?state=Uttar%20Pradesh&stream=Law'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: toCanonicalUrl('/colleges?state=Uttar%20Pradesh&stream=Medical'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: toCanonicalUrl('/colleges?region=delhi-ncr&stream=Medical'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: toCanonicalUrl('/colleges?state=Delhi&stream=Medical'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: toCanonicalUrl('/colleges?state=Uttar%20Pradesh&city=Lucknow'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: toCanonicalUrl('/colleges?state=Uttar%20Pradesh&city=Lucknow&stream=Medical'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: toCanonicalUrl('/colleges?state=Uttar%20Pradesh&city=Greater%20Noida&stream=Medical'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.75,
    },
    {
      url: toCanonicalUrl('/colleges?state=Uttar%20Pradesh&city=Greater%20Noida'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: toCanonicalUrl('/colleges?state=Uttar%20Pradesh&city=Noida'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: toCanonicalUrl('/colleges?region=delhi-ncr'),
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: toCanonicalUrl('/colleges?region=delhi-ncr&stream=Engineering'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: toCanonicalUrl('/colleges?region=delhi-ncr&stream=Management'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: toCanonicalUrl('/management-colleges'),
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: toCanonicalUrl('/mba-colleges'),
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: toCanonicalUrl('/bba-colleges'),
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.85,
    },
    {
      url: toCanonicalUrl('/executive-mba-colleges'),
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.85,
    },
    ...MANAGEMENT_STATES.map((st) => ({
      url: toCanonicalUrl(`/management-colleges/${st.slug}`),
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    {
      url: toCanonicalUrl('/colleges?region=delhi-ncr&stream=Law'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: toCanonicalUrl('/colleges?state=Delhi'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: toCanonicalUrl('/colleges?state=Delhi&stream=Engineering'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: toCanonicalUrl('/colleges?state=Haryana'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: toCanonicalUrl('/colleges?state=Haryana&stream=Engineering'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.75,
    },
    {
      url: toCanonicalUrl('/colleges?state=Haryana&city=Gurugram'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: toCanonicalUrl('/colleges?state=Haryana&city=Faridabad'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.75,
    },
    {
      url: toCanonicalUrl('/colleges?state=Haryana&city=Sonipat'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.75,
    },
    {
      url: toCanonicalUrl('/colleges?state=Uttar%20Pradesh&city=Ghaziabad'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: toCanonicalUrl('/colleges?state=Uttar%20Pradesh&city=Noida&stream=Engineering'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.75,
    },
    {
      url: toCanonicalUrl('/colleges?state=Uttar%20Pradesh&city=Greater%20Noida&stream=Engineering'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.75,
    },
    {
      url: toCanonicalUrl('/terms-and-conditions'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: toCanonicalUrl('/privacy-policy'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: toCanonicalUrl('/grievance-redressal'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
  ];

  const collegeRoutes: MetadataRoute.Sitemap = colleges.map((c) => ({
    url: toCanonicalUrl(`/colleges/${c.slug}`),
    lastModified: c.updated_at ? new Date(c.updated_at) : now,
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  const blogRoutes: MetadataRoute.Sitemap = blogs.map((b) => ({
    url: toCanonicalUrl(`/blog/${b.slug}`),
    lastModified: b.updated_at ? new Date(b.updated_at) : now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const seen = new Set<string>();
  const combined: MetadataRoute.Sitemap = [];
  for (const entry of [...staticRoutes, ...collegeRoutes, ...blogRoutes]) {
    if (!seen.has(entry.url)) {
      seen.add(entry.url);
      combined.push(entry);
    }
  }
  return combined;
}
