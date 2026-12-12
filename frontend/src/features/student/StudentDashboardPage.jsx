import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getStudentDashboard } from '../../api/endpoints/student.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Banner,
  Card,
  KpiTile,
  RouteDots,
  StatusPill,
  Skeleton,
  ErrorState,
} from '../../design-system/components/index.js';
import { statusTone } from '../shared/statusMaps.js';

export function StudentDashboardPage() {
  const { t } = useTranslation();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['student-dashboard'],
    queryFn: getStudentDashboard,
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      </div>
    );
  }

  if (error) return <ErrorState message={error.message} onRetry={refetch} />;

  return (
    <div className="space-y-5">
      <PageTitle title="Student Dashboard" />

      {data.deadlineReminder && (
        <Banner tone="warning" title="Return & withdrawal deadline">
          {data.deadlineReminder.text}
        </Banner>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiTile
          label="Active requests"
          value={data.kpis.activeRequests.count}
          hint={data.kpis.activeRequests.label}
          tone="info"
        />
        <KpiTile
          label="Pending at"
          value={data.kpis.pendingAt?.officeTitle || 'None'}
          tone="warning"
        />
        <KpiTile
          label="Approved offices"
          value={`${data.kpis.approvedOffices.approved} / ${data.kpis.approvedOffices.total}`}
          tone="success"
        />
        <KpiTile
          label="Unread notices"
          value={data.kpis.unreadNotices}
          tone="neutral"
        />
      </div>

      {data.currentRequest && (
        <Card
          title={`Current request · ${data.currentRequest.referenceNo}`}
          action={
            <StatusPill
              tone={statusTone(data.currentRequest.status)}
              label={t(`status.${data.currentRequest.status}`, data.currentRequest.status)}
            />
          }
        >
          <RouteDots steps={data.currentRequest.route} showLabels />
          <div className="mt-4">
            <Link
              to={`/student/requests/${data.currentRequest.requestId}`}
              className="inline-flex min-h-[44px] items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover"
            >
              View request progress
            </Link>
          </div>
        </Card>
      )}

      <Card title="Start a new request">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(data.forms || []).map((f) => (
            <Link
              key={f.typeCode}
              to={
                f.openRequestId
                  ? `/student/requests/${f.openRequestId}`
                  : `/student/request/${f.typeCode}`
              }
              className="flex min-h-[88px] flex-col justify-between rounded-lg border border-border bg-slate-50/70 p-3 hover:border-primary hover:bg-blue-50/30"
            >
              <div>
                <p className="text-sm font-semibold text-navy">{f.name}</p>
                <p className="mt-0.5 text-xs text-slate-600">{f.formNoLabel}</p>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-slate-600">
                <span>{f.officeCount} offices</span>
                {f.suggested && <StatusPill tone="info" label="Suggested" />}
              </div>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
}
