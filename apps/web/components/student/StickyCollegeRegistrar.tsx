'use client';

import { useEffect } from 'react';
import {
  useStudentPortal,
  type ActiveCollegeStickyInfo,
} from '@/components/student/StudentPortalProvider';

export function StickyCollegeRegistrar({
  college,
}: {
  college: ActiveCollegeStickyInfo;
}) {
  const { setActiveCollege } = useStudentPortal();

  useEffect(() => {
    setActiveCollege(college);
    return () => {
      setActiveCollege(null);
    };
  }, [
    college.id,
    college.name,
    college.slug,
    college.applicationUrl,
    college.officialWebsite,
    setActiveCollege,
  ]);

  return null;
}
