import type { Metadata } from 'next';
import { UnderMaintenance } from '@/components/maintenance/UnderMaintenance';

export const metadata: Metadata = {
  title: 'Scholarships & Financial Aid | MMT Education CampusGuide',
  description:
    'Our dedicated Scholarships & Education Loan directory is currently under development on CampusGuide.',
  robots: { index: false, follow: true },
};

export default function ScholarshipsMaintenancePage() {
  return (
    <UnderMaintenance
      pageTitle="Scholarships & Financial Aid"
      sectionLabel="Feature Coming Soon"
    />
  );
}
