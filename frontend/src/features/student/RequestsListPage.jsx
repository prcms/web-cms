import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { listMyRequests } from '../../api/endpoints/requests.js';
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
import { statusTone } from '../shared/statusMaps.js';

const STATUS_TABS = [
  { key: '', label: 'All' },
  { key: 'IN_REVIEW', label: 'In review' },
  { key: 'RETURNED', label: 'Returned' },
  { key: 'COMPLETED', label: 'Completed' },
  { key: 'DRAFT', label: 'Drafts' },
];

export function RequestsListPage() {
  const { t } = useTranslation();
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['my-requests', status, q, page],
    queryFn: () => listMyRequests({ status: status || undefined, q: q || undefined, page }),
  });

  function actionLink(row) {
    if (row.primaryAction === 'CONTINUE') {
      return { to: `/student/requests/${row.requestId}/edit/part-1`, label: 'Continue' };
    }
    if (row.primaryAction === 'CORRECT') {
      return { to: `/student/requests/${row.requestId}/correct`, label: 'Correct' };
    }
    if (row.primaryAction === 'DOWNLOAD_PDF') {
      return { to: `/student/requests/${row.requestId}/record`, label: 'View PDF' };
    }
    return { to: `/student/requests/${row.requestId}`, label: 'View' };
  }

  const columns = [
    { key: 'referenceNo', label: 'Reference', render: (r) => r.referenceNo || 'Draft' },
    { key: 'formName', label: 'Form' },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <StatusPill tone={statusTone(r.status)} label={t(`status.${r.status}`, r.status)} />,
    },
    { key: 'currentOfficeTitle', label: 'Current office', render: (r) => r.currentOfficeTitle || '—' },
    { key: 'updatedAt', label: 'Updated', render: (r) => formatDateTime(r.updatedAt) },
    {
      key: 'action',
      label: 'Action',
      render: (r) => {
        const link = actionLink(r);
        return (
          <Link to={link.to} className="font-medium text-primary hover:underline">
            {link.label}
          </Link>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      <PageTitle title="Status Tracking" subtitle="All of your clearance requests and drafts." />

      <Card>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Tabs
            items={STATUS_TABS}
            activeKey={status}
            onChange={(key) => {
              setStatus(key);
              setPage(1);
            }}
          />
          <div className="w-full sm:w-64">
            <SearchInput value={q} onChange={setQ} placeholder="Search reference or form…" />
          </div>
        </div>

        <DataTable
          columns={columns}
          rows={data?.items || []}
          rowKey={(r) => r.requestId}
          loading={isLoading}
          error={error?.message || null}
          onRetry={refetch}
          emptyTitle="No clearance requests yet"
          emptyDescription="Start a new clearance request from your dashboard or the Request menu."
        />

        {data && (
          <Pagination
            page={data.page}
            pageSize={data.pageSize}
            total={data.total}
            onPageChange={setPage}
          />
        )}
      </Card>
    </div>
  );
}
