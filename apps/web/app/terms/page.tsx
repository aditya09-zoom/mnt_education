import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Breadcrumbs } from '@/components/colleges/Breadcrumbs';
import { SplitHeading } from '@/components/animations/SplitHeading';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbSchema, buildWebPageSchema } from '@/lib/seo/schema';

export const metadata: Metadata = buildPageMetadata({
  title: 'Terms of Use | MMT Education CampusGuide',
  description:
    'Review the Terms of Use for MMT Education CampusGuide, including student counselling guidelines and institutional fee and eligibility disclaimers.',
  path: '/terms',
});

export default function TermsPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Terms of Use', path: '/terms' },
        ])}
      />
      <JsonLd
        data={buildWebPageSchema({
          name: 'Terms of Use | MMT Education CampusGuide',
          description:
            'Terms of Use and student guidance disclaimers for MMT Education CampusGuide.',
          path: '/terms',
        })}
      />
      <Navbar />
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Terms of Use' },
        ]}
      />
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <SplitHeading
          as="h1"
          greenText="Terms"
          blackText="of Use"
          align="left"
          immediate
          className="text-3xl"
        />
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-700 sm:text-base">
          <p>
            By creating a student account or requesting Free Counselling on MMT Education
            CampusGuide, you agree to provide accurate contact information so academic
            counsellors can assist with college shortlisting and admission guidance.
          </p>
          <p>
            Final tuition fees, eligibility norms, and admission deadlines are governed by
            the respective institutions and counselling authorities.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
