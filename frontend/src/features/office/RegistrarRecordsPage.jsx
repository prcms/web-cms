import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { listRegistrarRecords } from '../../api/endpoints/office.js';
import { completionPdfUrl } from '../../api/endpoints/requests.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Card,
  DataTable,
  Pagination,
  SearchInput,
} from '../../design-system/components/index.js';
import { formatDateTime } from '../shared/formatters.js';

export function RegistrarRecordsPage() {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['registrar-records', q, page],
    queryFn: () => listRegistrarRecords({ q, page, pageSize: 20 }),
  });

  const columns = [
    {
      key: 'referenceNo',
      label: 'Reference',
      render: (r) => (
        <Link to={`/office/records/${r.requestId}`} className="font-medium text-primary hover:underline">
          {r.referenceNo}
        </Link>
      ),
    },
    {
      key: 'studentName',
      label: 'Student',
      render: (r) => `${r.studentName} (${r.studentNumber})`,
    },
    { key: 'formName', label: 'Form' },
    { key: 'completedAt', label: 'Completed', render: (r) => formatDateTime(r.completedAt) },
    {
      key: 'actions',
      label: 'PDF',
      render: (r) => (
        <a
          href={completionPdfUrl(r.requestId)}
          target="_blank"
          rel="noreferrer"
          className="font-medium text-primary hover:underline"
        >
          Download PDF
        </a>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageTitle
        title="Completed Records"
        subtitle="Registrar archive of completed student clearances in your college."
      />

      <Card>
        <div className="space-y-4">
          <div className="max-w-md">
            <SearchInput
              value={q}
              onChange={(val) => {
                setQ(val);
                setPage(1);
              }}
              placeholder="Search reference, student name, or ID"
            />
          </div>

          <DataTable
            columns={columns}
            rows={data?.items || []}
            rowKey={(r) => r.requestId}
            loading={isLoading}
            error={error?.message}
            onRetry={refetch}
            emptyTitle="No completed records yet"
            emptyDescription="Completed clearance records will appear here after final Registrar approval."
          />

          {data && (
            <Pagination
              page={data.page}
              pageSize={data.pageSize}
              total={data.total}
              onPageChange={setPage}
            />
          )}
        </div>
      </Card>
    </div>
  );
}
