import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getOfficeDashboard } from '../../api/endpoints/office.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Bar,
  Card,
  DataTable,
  ErrorState,
  KpiTile,
  Skeleton,
  StatusPill,
} from '../../design-system/components/index.js';
import { formatDateTime } from '../shared/formatters.js';
import { statusTone } from '../shared/statusMaps.js';

export function OfficeDashboardPage() {
  const { t } = useTranslation();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['office-dashboard'],
    queryFn: getOfficeDashboard,
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-64" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }
  if (error) return <ErrorState message={error.message} onRetry={refetch} />;

  const isRegistrar = data.office?.officeTypeCode === 'REGISTRAR';

  const columns = [
    {
      key: 'referenceNo',
      label: 'Reference',
      render: (r) => (
        <Link to={`/office/tasks/${r.taskId}`} className="font-medium text-primary hover:underline">
          {r.referenceNo}
        </Link>
      ),
    },
    { key: 'studentName', label: 'Student', render: (r) => `${r.studentName} (${r.studentNumber})` },
    { key: 'formName', label: 'Form' },
    {
      key: 'displayState',
      label: 'Status',
      render: (r) => (
        <StatusPill tone={statusTone(r.displayState)} label={t(`status.${r.displayState}`, r.displayState)} />
      ),
    },
    { key: 'activatedAt', label: 'In queue since', render: (r) => formatDateTime(r.activatedAt) },
  ];

  return (
    <div className="space-y-6">
      <PageTitle
        title={data.office?.title || 'Office Dashboard'}
        subtitle={
          data.office?.scopeType === 'CROSS_COLLEGE'
            ? 'Cross-college clearing office'
            : 'College clearing office'
        }
        actions={
          <Link
            to="/office/tasks"
            className="inline-flex min-h-[44px] items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover"
          >
            Open task queue
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiTile label="Pending review" value={data.counts.pending} tone="warning" />
        <KpiTile label="Overdue" value={data.counts.overdue} tone="danger" />
        <KpiTile label="Resubmitted" value={data.counts.resubmitted} tone="info" />
        {isRegistrar ? (
          <KpiTile
            label="Waiting on earlier offices"
            value={data.counts.waiting}
            tone="neutral"
            hint="Cannot be approved until earlier stages complete"
          />
        ) : (
          <KpiTile label="Approved by this office" value={data.counts.decided} tone="success" />
        )}
      </div>

      {data.scopeBreakdown && (
        <Card
          title="Dual-scope queue breakdown (KEN-01)"
          description="Local 6 Kilo undergraduate/evening requests vs. cross-college graduate and Lost ID requests (FR-047, FR-048)."
        >
          <div className="space-y-3">
            <Bar
              label="Local (6 Kilo campus — Undergraduate & Evening)"
              value={data.scopeBreakdown.local}
              max={Math.max(data.counts.pending, 1)}
              tone="primary"
            />
            <Bar
              label="Cross-college (All AAU colleges — Graduate & Lost ID)"
              value={data.scopeBreakdown.crossCollege}
              max={Math.max(data.counts.pending, 1)}
              tone="warning"
            />
          </div>
        </Card>
      )}

      <Card
        title="Oldest pending tasks"
        actions={
          <Link to="/office/tasks" className="text-xs font-medium text-primary hover:underline">
            View full queue
          </Link>
        }
      >
        <DataTable
          columns={columns}
          rows={data.previewTasks || []}
          rowKey={(r) => r.taskId}
          emptyTitle="Queue is clear"
          emptyDescription="There are no pending clearance tasks awaiting your review."
        />
      </Card>
    </div>
  );
}
