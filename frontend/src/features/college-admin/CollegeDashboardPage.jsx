import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getCollegeDashboard } from '../../api/endpoints/college.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Banner,
  Card,
  DataTable,
  ErrorState,
  KpiTile,
  Skeleton,
  StatusPill,
} from '../../design-system/components/index.js';
import { formatDateTime } from '../shared/formatters.js';

export function CollegeDashboardPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['college-dashboard'],
    queryFn: getCollegeDashboard,
  });

  if (isLoading) return <Skeleton className="h-80" />;
  if (error) return <ErrorState message={error.message} onRetry={refetch} />;

  const perfColumns = [
    { key: 'title', label: 'Office' },
    { key: 'pending', label: 'Pending' },
    { key: 'overdue', label: 'Overdue' },
    { key: 'approved', label: 'Approved' },
  ];

  const recColumns = [
    {
      key: 'referenceNo',
      label: 'Reference',
      render: (r) => (
        <Link to={`/college/records/${r.recordId}`} className="font-medium text-primary hover:underline">
          {r.referenceNo}
        </Link>
      ),
    },
    { key: 'studentName', label: 'Student' },
    { key: 'formName', label: 'Form' },
    {
      key: 'recordState',
      label: 'Filing state',
      render: (r) => <StatusPill tone="info" label={r.recordState} />,
    },
    { key: 'createdAt', label: 'Received', render: (r) => formatDateTime(r.createdAt) },
  ];

  return (
    <div className="space-y-6">
      <PageTitle
        title={`${data.college.name} (${data.college.code})`}
        subtitle={`College Administrator Console · ${data.college.campus} Campus`}
        actions={
          <Link
            to="/college/overdue"
            className="inline-flex min-h-[44px] items-center rounded-md border border-border px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            Overdue tasks ({data.counts.overdueTasks})
          </Link>
        }
      />

      <Banner tone="info" title="Supervisor role boundary (BR-007, FR-017)">
        College Administrators monitor requests, manage college offices and staff, send reminders,
        reassign college tasks, and file completed records. You never approve or return clearance
        requests.
      </Banner>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <KpiTile label="In review" value={data.counts.inReview} tone="warning" />
        <KpiTile label="Overdue tasks" value={data.counts.overdueTasks} tone="danger" />
        <KpiTile label="Returned" value={data.counts.returned} tone="danger" />
        <KpiTile label="Completed" value={data.counts.completed} tone="success" />
        <KpiTile label="New records to file" value={data.counts.newRecords} tone="info" />
      </div>

      <Card
        title="Office performance"
        action={
          <Link to="/college/offices" className="text-xs font-medium text-primary hover:underline">
            Manage offices
          </Link>
        }
      >
        <DataTable
          columns={perfColumns}
          rows={data.officePerformance || []}
          rowKey={(r) => r.officeId}
          emptyTitle="No active offices"
          emptyDescription="Create college offices from the Offices screen."
        />
      </Card>

      <Card
        title="Received from Registrar Office (New)"
        action={
          <Link to="/college/records" className="text-xs font-medium text-primary hover:underline">
            All completed records
          </Link>
        }
      >
        <DataTable
          columns={recColumns}
          rows={data.recentRecords || []}
          rowKey={(r) => r.recordId}
          emptyTitle="No unfiled records"
          emptyDescription="Completed clearances from the Registrar will appear here for filing."
        />
      </Card>
    </div>
  );
}
