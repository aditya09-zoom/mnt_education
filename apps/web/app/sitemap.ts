import type { MetadataRoute } from 'next';
import { getPublishedCollegeSlugsForSitemap } from '@/lib/colleges/queries';
import { toCanonicalUrl } from '@/lib/seo/canonical';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const colleges = await getPublishedCollegeSlugsForSitemap();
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
      url: toCanonicalUrl('/privacy'),
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: toCanonicalUrl('/terms'),
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];

  const collegeRoutes: MetadataRoute.Sitemap = colleges.map((c) => ({
    url: toCanonicalUrl(`/colleges/${c.slug}`),
    lastModified: c.updated_at ? new Date(c.updated_at) : now,
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  return [...staticRoutes, ...collegeRoutes];
}
