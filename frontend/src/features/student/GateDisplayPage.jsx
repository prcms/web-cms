import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getGateView } from '../../api/endpoints/requests.js';
import {
  Avatar,
  Banner,
  Card,
  ErrorState,
  RouteDots,
  Skeleton,
  StatusPill,
} from '../../design-system/components/index.js';
import { statusTone } from '../shared/statusMaps.js';

/**
 * Phone-sized Gate Display for Lost ID (360-390 px safe, STU-46, BR-005, DC-21).
 * Read-only: changes no status; gate guards have no account.
 */
export function GateDisplayPage() {
  const { requestId } = useParams();
  const { t } = useTranslation();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['gate-view', requestId],
    queryFn: () => getGateView(requestId),
  });

  if (isLoading) return <Skeleton className="mx-auto h-96 max-w-sm" />;
  if (error) return <ErrorState message={error.message} onRetry={refetch} />;

  return (
    <div className="mx-auto max-w-sm space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-navy">AAU Gate Display</h1>
        <Link
          to={`/student/requests/${requestId}`}
          className="text-xs font-medium text-primary hover:underline"
        >
          Back
        </Link>
      </div>

      {/* Centered identity card matching STU-46 */}
      <Card>
        <div className="flex flex-col items-center text-center">
          <Avatar name={data.student.fullName} photoUrl={data.student.photoUrl} size="lg" />
          <p className="mt-3 text-base font-semibold text-navy">{data.student.fullName}</p>
          <p className="text-xs text-slate-600">
            {data.student.studentNumber} · {data.student.collegeCode}
            {data.student.yearLabel ? ` · Year ${data.student.yearLabel}` : ''}
          </p>
        </div>
      </Card>

      {/* Reference + Route progress (actual request status per DC-21) */}
      <Card>
        <div className="flex items-start justify-between gap-2 border-b border-border pb-3">
          <div>
            <p className="text-xs text-slate-500">Reference</p>
            <p className="font-semibold text-slate-900">{data.referenceNo || 'Draft'}</p>
          </div>
          <StatusPill
            tone={statusTone(data.status)}
            label={t(`status.${data.status}`, data.status)}
          />
        </div>
        <div className="pt-3">
          <RouteDots steps={data.route || []} showLabels />
        </div>
      </Card>

      {/* Police receipt dashed callout matching STU-46 */}
      <Card title="Police receipt">
        <div className="rounded-md border border-dashed border-blue-300 bg-blue-50/40 px-3 py-3 text-center text-xs text-slate-700">
          {data.policeReceipt?.receiptNo ? (
            <>
              <p className="font-semibold text-navy">
                Receipt no. {data.policeReceipt.receiptNo}
                {data.policeReceipt.receiptDate ? ` · ${data.policeReceipt.receiptDate}` : ''}
              </p>
              {data.policeReceipt.station && (
                <p className="mt-0.5 text-slate-600">{data.policeReceipt.station}</p>
              )}
            </>
          ) : (
            <p>No police receipt recorded yet.</p>
          )}
        </div>
      </Card>

      {/* Prominent amber notice matching STU-46 */}
      <Banner tone="warning" title="Not an approval">
        {data.notice}
      </Banner>
    </div>
  );
}
