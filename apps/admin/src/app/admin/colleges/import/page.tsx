import React from 'react';
import { requireAdmin } from '@/lib/auth/session';
import { PageHeader } from '@/components/ui/PageHeader';
import { BulkImportClient } from '@/modules/colleges/BulkImportClient';

export default async function ImportCollegesPage() {
  await requireAdmin('colleges:write');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bulk Import Colleges"
        description="Preview, validate, detect duplicates, and import verified college profiles into CampusGuide."
        breadcrumbs={[
          { label: 'Colleges', href: '/admin/colleges' },
          { label: 'Bulk Import' },
        ]}
      />
      <BulkImportClient />
    </div>
  );
}
