import type { Metadata } from 'next';
import {
  DEFAULT_OG_IMAGE_PATH,
  SITE_NAME,
  toAbsoluteMediaUrl,
  toCanonicalUrl,
} from './canonical';

export interface BuildPageMetadataInput {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  ogImage?: string | null;
  robots?: Metadata['robots'];
}

export function buildPageMetadata(input: BuildPageMetadataInput): Metadata {
  const canonical = toCanonicalUrl(input.path);
  const ogImageUrl = toAbsoluteMediaUrl(input.ogImage || DEFAULT_OG_IMAGE_PATH);

  return {
    title: input.title,
    description: input.description,
    ...(input.keywords ? { keywords: input.keywords } : {}),
    alternates: {
      canonical,
    },
    ...(input.robots ? { robots: input.robots } : {}),
    openGraph: {
      title: input.title,
      description: input.description,
      url: canonical,
      siteName: SITE_NAME,
      type: 'website',
      locale: 'en_IN',
      ...(ogImageUrl
        ? {
            images: [
              {
                url: ogImageUrl,
                alt: input.title,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: input.title,
      description: input.description,
      ...(ogImageUrl ? { images: [ogImageUrl] } : {}),
    },
  };
}
