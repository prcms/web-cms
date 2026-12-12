import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { listCollegeRecords } from '../../api/endpoints/college.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Card,
  DataTable,
  Pagination,
  SearchInput,
  StatusPill,
  Tabs,
} from '../../design-system/components/index.js';
import { formatDateTime } from '../shared/formatters.js';

const FILING_TABS = [
  { key: 'ALL', label: 'All' },
  { key: 'NEW', label: 'New' },
  { key: 'FILED', label: 'Filed' },
];

export function CollegeRecordsPage() {
  const [state, setState] = useState('ALL');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['college-records', state, q, page],
    queryFn: () => listCollegeRecords({ state, q, page, pageSize: 20 }),
  });

  const columns = [
    {
      key: 'referenceNo',
      label: 'Reference',
      render: (r) => (
        <Link to={`/college/records/${r.recordId}`} className="font-medium text-primary hover:underline">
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
    {
      key: 'recordState',
      label: 'Filing state',
      render: (r) => (
        <StatusPill tone={r.recordState === 'FILED' ? 'success' : 'info'} label={r.recordState} />
      ),
    },
    { key: 'completedAt', label: 'Completed', render: (r) => formatDateTime(r.completedAt) },
  ];

  return (
    <div className="space-y-5">
      <PageTitle
        title="Completed Records"
        subtitle="File completed clearance records received from the Registrar Office (BR-053)."
      />
      <Card>
        <div className="space-y-4">
          <Tabs
            items={FILING_TABS}
            activeKey={state}
            onChange={(next) => {
              setState(next);
              setPage(1);
            }}
          />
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
            rowKey={(r) => r.recordId}
            loading={isLoading}
            error={error?.message}
            onRetry={refetch}
            emptyTitle="No completed records"
            emptyDescription="Completed clearances will appear here after final Registrar approval."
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
