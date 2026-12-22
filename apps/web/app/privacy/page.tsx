import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Breadcrumbs } from '@/components/colleges/Breadcrumbs';
import { SplitHeading } from '@/components/animations/SplitHeading';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbSchema, buildWebPageSchema } from '@/lib/seo/schema';

export const metadata: Metadata = buildPageMetadata({
  title: 'Privacy Policy | MMT Education CampusGuide',
  description:
    'Read how MMT Education CampusGuide handles student account data, authentication privacy via Supabase Auth, and Row Level Security protections.',
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Privacy Policy', path: '/privacy' },
        ])}
      />
      <JsonLd
        data={buildWebPageSchema({
          name: 'Privacy Policy | MMT Education CampusGuide',
          description:
            'Student privacy practices, authentication security, and Row Level Security policy for MMT Education CampusGuide.',
          path: '/privacy',
        })}
      />
      <Navbar />
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Privacy Policy' },
        ]}
      />
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <SplitHeading
          as="h1"
          greenText="Privacy"
          blackText="Policy"
          align="left"
          immediate
          className="text-3xl"
        />
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-700 sm:text-base">
          <p>
            MMT Education CampusGuide collects student account information (such as full
            name, email address, mobile number, and academic preferences) solely to provide
            personalized college discovery and free admission counselling services.
          </p>
          <p>
            Authentication credentials are managed securely via Supabase Auth, and access
            to personal counselling submissions is protected by Row Level Security (RLS).
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
