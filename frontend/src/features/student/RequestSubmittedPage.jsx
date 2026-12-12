import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { getMyRequest } from '../../api/endpoints/requests.js';
import { Banner, Card, Skeleton, ErrorState } from '../../design-system/components/index.js';

export function RequestSubmittedPage() {
  const { requestId } = useParams();
  const { data: req, isLoading, error, refetch } = useQuery({
    queryKey: ['my-request', requestId],
    queryFn: () => getMyRequest(requestId),
  });

  if (isLoading) return <Skeleton className="h-48" />;
  if (error) return <ErrorState message={error.message} onRetry={refetch} />;

  const firstOffice = req.route?.find((s) => s.state === 'PENDING')?.officeTitle;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Banner tone="success" title="Clearance request submitted">
        Your request has been assigned reference <strong>{req.referenceNo}</strong> and routed to{' '}
        <strong>{firstOffice || 'the first office'}</strong>.
      </Banner>

      <Card title={req.formName} subtitle={req.formNoLabel}>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium text-slate-500">Reference No.</dt>
            <dd className="font-semibold text-navy">{req.referenceNo}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Status</dt>
            <dd>{req.status}</dd>
          </div>
        </dl>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to={`/student/requests/${requestId}`}
            className="inline-flex min-h-[44px] items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover"
          >
            Track request status
          </Link>
          <Link
            to="/student"
            className="inline-flex min-h-[44px] items-center rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Back to dashboard
          </Link>
        </div>
      </Card>
    </div>
  );
}
