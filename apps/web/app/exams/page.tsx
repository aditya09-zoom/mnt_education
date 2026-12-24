import type { Metadata } from 'next';
import { UnderMaintenance } from '@/components/maintenance/UnderMaintenance';

export const metadata: Metadata = {
  title: 'Entrance Exams & Cutoffs Hub | MMT Education CampusGuide',
  description:
    'Dedicated entrance exam guides and cutoff trackers are currently under development on CampusGuide.',
  robots: { index: false, follow: true },
};

export default function ExamsMaintenancePage() {
  return (
    <UnderMaintenance
      pageTitle="Entrance Exams & Cutoffs"
      sectionLabel="Feature Coming Soon"
    />
  );
}
