import type { Metadata } from 'next';
import { UnderMaintenance } from '@/components/maintenance/UnderMaintenance';

export const metadata: Metadata = {
  title: 'College & Rank Predictor | MMT Education CampusGuide',
  description:
    'The interactive College & Rank Predictor tool is currently under development on CampusGuide.',
  robots: { index: false, follow: true },
};

export default function PredictorMaintenancePage() {
  return (
    <UnderMaintenance
      pageTitle="College & Rank Predictor"
      sectionLabel="Feature Coming Soon"
    />
  );
}
