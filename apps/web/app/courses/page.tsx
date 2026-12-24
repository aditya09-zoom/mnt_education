import type { Metadata } from 'next';
import { UnderMaintenance } from '@/components/maintenance/UnderMaintenance';

export const metadata: Metadata = {
  title: 'Courses & Degree Programs Hub | MMT Education CampusGuide',
  description:
    'Our dedicated Courses & Syllabus exploration directory is currently under development on CampusGuide.',
  robots: { index: false, follow: true },
};

export default function CoursesMaintenancePage() {
  return (
    <UnderMaintenance
      pageTitle="Courses & Degree Programs"
      sectionLabel="Feature Coming Soon"
    />
  );
}
