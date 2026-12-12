import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getAdminDashboard } from '../../api/endpoints/admin.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Banner,
  Card,
  ErrorState,
  KpiTile,
  Skeleton,
  StatusPill,
} from '../../design-system/components/index.js';

export function AdminDashboardPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: getAdminDashboard,
  });

  if (isLoading) return <Skeleton className="h-72" />;
  if (error) return <ErrorState message={error.message} onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <PageTitle
        title="Platform Console"
        subtitle="System Administrator aggregates and service health (UI-02)."
      />

      <Banner tone="info" title="System governance boundary (FR-017)">
        System Administrators configure colleges, roles, workflows, settings, imports, and AI
        knowledge documents using aggregate metrics only — never viewing or deciding individual
        student requests.
      </Banner>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiTile label="Active colleges" value={data.aggregates.collegesActive} tone="info" />
        <KpiTile label="Active accounts" value={data.aggregates.activeUsers} tone="info" />
        <KpiTile label="Completed clearances" value={data.aggregates.requestsCompleted} tone="success" />
        <KpiTile
          label="Indexed AI knowledge docs"
          value={data.aggregates.indexedKnowledgeVersions}
          tone="neutral"
        />
      </div>

      <Card title="Integration & platform status (DC-24)">
        <dl className="grid gap-4 text-sm sm:grid-cols-3">
          <div className="flex items-center justify-between rounded-md bg-slate-50 p-3">
            <dt className="font-medium text-slate-700">MySQL 8 Database</dt>
            <dd>
              <StatusPill tone="success" label={data.health.database} />
            </dd>
          </div>
          <div className="flex items-center justify-between rounded-md bg-slate-50 p-3">
            <dt className="font-medium text-slate-700">Email Adapter</dt>
            <dd>
              <StatusPill tone="info" label={data.health.emailAdapter} />
            </dd>
          </div>
          <div className="flex items-center justify-between rounded-md bg-slate-50 p-3">
            <dt className="font-medium text-slate-700">Gemini File Search</dt>
            <dd>
              <StatusPill
                tone={data.health.aiConfigured ? 'success' : 'neutral'}
                label={data.health.aiConfigured ? 'Configured' : 'Not configured'}
              />
            </dd>
          </div>
        </dl>
      </Card>

      <div className="flex flex-wrap gap-3">
        <Link
          to="/admin/colleges"
          className="inline-flex min-h-[44px] items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover"
        >
          Manage colleges
        </Link>
        <Link
          to="/admin/workflows"
          className="inline-flex min-h-[44px] items-center rounded-md border border-border px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
        >
          Form workflows
        </Link>
        <Link
          to="/admin/ai-knowledge"
          className="inline-flex min-h-[44px] items-center rounded-md border border-border px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
        >
          AI Knowledge Management
        </Link>
      </div>
    </div>
  );
}
