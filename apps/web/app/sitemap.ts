import type { MetadataRoute } from 'next';
import { getPublishedCollegeSlugsForSitemap } from '@/lib/colleges/queries';

export const dynamic = 'force-dynamic';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const colleges = await getPublishedCollegeSlugsForSitemap();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${APP_URL}/`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${APP_URL}/colleges`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${APP_URL}/colleges?state=Uttar%20Pradesh`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.85,
    },
    {
      url: `${APP_URL}/colleges?state=Uttar%20Pradesh&city=Greater%20Noida`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${APP_URL}/colleges?state=Uttar%20Pradesh&city=Noida`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${APP_URL}/colleges?state=Uttar%20Pradesh&stream=Law`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
  ];

  const collegeRoutes: MetadataRoute.Sitemap = colleges.map((c) => ({
    url: `${APP_URL}/colleges/${c.slug}`,
    lastModified: c.updated_at ? new Date(c.updated_at) : now,
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  return [...staticRoutes, ...collegeRoutes];
}
