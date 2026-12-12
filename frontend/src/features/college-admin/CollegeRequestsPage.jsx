import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { listCollegeRequests } from '../../api/endpoints/college.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Banner,
  Card,
  DataTable,
  Pagination,
  SearchInput,
  StatusPill,
  Tabs,
} from '../../design-system/components/index.js';
import { formatDateTime } from '../shared/formatters.js';
import { statusTone } from '../shared/statusMaps.js';

const REQUEST_TABS = [
  { key: 'ALL', label: 'All' },
  { key: 'IN_REVIEW', label: 'In review' },
  { key: 'OVERDUE', label: 'Overdue' },
  { key: 'RETURNED', label: 'Returned' },
  { key: 'COMPLETED', label: 'Completed' },
];

export function CollegeRequestsPage() {
  const { t } = useTranslation();
  const [tab, setTab] = useState('ALL');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['college-requests', tab, q, page],
    queryFn: () => listCollegeRequests({ tab, q, page, pageSize: 20 }),
  });

  const columns = [
    {
      key: 'referenceNo',
      label: 'Reference',
      render: (r) => (
        <Link to={`/college/requests/${r.requestId}`} className="font-medium text-primary hover:underline">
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
    { key: 'currentOfficeTitle', label: 'Current office', render: (r) => r.currentOfficeTitle || '—' },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <StatusPill tone={statusTone(r.status)} label={t(`status.${r.status}`, r.status)} />,
    },
    { key: 'updatedAt', label: 'Updated', render: (r) => formatDateTime(r.updatedAt) },
  ];

  return (
    <div className="space-y-5">
      <PageTitle
        title="College Requests"
        subtitle="Supervisor monitoring view for all submitted requests in your college."
      />

      <Banner tone="info">
        Read-only monitoring (BR-007, FR-017, DC-14): you can inspect progress, send reminders, or
        reassign stalled tasks within your college, but never approve or return requests.
      </Banner>

      <Card>
        <div className="space-y-4">
          <Tabs
            items={REQUEST_TABS}
            activeKey={tab}
            onChange={(next) => {
              setTab(next);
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
            rowKey={(r) => r.requestId}
            loading={isLoading}
            error={error?.message}
            onRetry={refetch}
            emptyTitle="No matching requests"
            emptyDescription="No submitted college requests match this filter."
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
