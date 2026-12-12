import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { listMyAccessLog } from '../../api/endpoints/office.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Banner,
  Card,
  DataTable,
  Pagination,
  StatusPill,
} from '../../design-system/components/index.js';
import { formatDateTime } from '../shared/formatters.js';

export function AccessLogPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['office-access-log', page],
    queryFn: () => listMyAccessLog({ page, pageSize: 20 }),
  });

  const columns = [
    { key: 'viewedAt', label: 'Viewed at', render: (r) => formatDateTime(r.viewedAt) },
    { key: 'referenceNo', label: 'Request ref' },
    {
      key: 'studentName',
      label: 'Student',
      render: (r) => `${r.studentName}${r.studentNumber ? ` (${r.studentNumber})` : ''}`,
    },
    {
      key: 'item',
      label: 'Item accessed',
      render: (r) => <StatusPill tone="info" label={r.item} />,
    },
  ];

  return (
    <div className="space-y-5">
      <PageTitle
        title="My Access Log"
        subtitle="Append-only log of student photos and receipts you have opened (FR-113, BR-048)."
      />

      <Banner tone="info">
        Every view of a student photo or police receipt is automatically recorded in this read-only
        audit trail.
      </Banner>

      <Card>
        <DataTable
          columns={columns}
          rows={data?.items || []}
          rowKey={(r) => r.viewId}
          loading={isLoading}
          error={error?.message}
          onRetry={refetch}
          emptyTitle="No access events yet"
          emptyDescription="Viewing a student photo or police receipt during task review will appear here."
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
