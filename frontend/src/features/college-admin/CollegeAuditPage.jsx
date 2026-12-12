import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { listCollegeAudit } from '../../api/endpoints/college.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Banner,
  Card,
  DataTable,
  Pagination,
} from '../../design-system/components/index.js';
import { formatDateTime } from '../shared/formatters.js';

export function CollegeAuditPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['college-audit', page],
    queryFn: () => listCollegeAudit({ page, pageSize: 25 }),
  });

  const columns = [
    { key: 'occurredAt', label: 'Timestamp', render: (r) => formatDateTime(r.occurredAt) },
    { key: 'auditRef', label: 'Ref' },
    { key: 'actorName', label: 'Actor' },
    { key: 'action', label: 'Action' },
    { key: 'entityType', label: 'Entity' },
  ];

  return (
    <div className="space-y-5">
      <PageTitle
        title="College Audit Log"
        subtitle="Append-only operational and administrative history scoped to your college (BR-067, DC-28)."
      />
      <Banner tone="info">Audit records are append-only and cannot be edited or deleted.</Banner>
      <Card>
        <DataTable
          columns={columns}
          rows={data?.items || []}
          rowKey={(r) => r.auditId}
          loading={isLoading}
          error={error?.message}
          onRetry={refetch}
          emptyTitle="No audit entries yet"
          emptyDescription="College activity will appear here automatically."
        />
        {data && (
          <div className="mt-4">
            <Pagination
              page={data.page}
              pageSize={data.pageSize}
              total={data.total}
              onPageChange={setPage}
            />
          </div>
        )}
      </Card>
    </div>
  );
}
