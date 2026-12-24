import type { Metadata } from 'next';
import { UnderMaintenance } from '@/components/maintenance/UnderMaintenance';

export const metadata: Metadata = {
  title: 'Page Under Development | MMT Education CampusGuide',
  description:
    'This CampusGuide page is currently under development. Explore verified colleges or return to the homepage.',
  robots: { index: false, follow: true },
};

export default function GlobalNotFoundPage() {
  return (
    <UnderMaintenance
      sectionLabel="Page Under Maintenance"
      description="This page is currently under development or the URL has moved. Our team is working to make your experience better. Please check back soon."
    />
  );
}
