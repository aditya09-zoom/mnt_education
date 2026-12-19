import React from 'react';
import { requireAdmin } from '@/lib/auth/session';
import { PageHeader } from '@/components/ui/PageHeader';
import { CollegeForm } from '@/modules/colleges/CollegeForm';

export default async function CreateCollegePage() {
  await requireAdmin('colleges:write');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Add New College"
        description="Complete the 11-step verified college profile for CampusGuide."
        breadcrumbs={[
          { label: 'Colleges', href: '/admin/colleges' },
          { label: 'Create' },
        ]}
      />
      <CollegeForm mode="create" />
    </div>
  );
}
