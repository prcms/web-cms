import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { getCompletion } from '../../api/endpoints/requests.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Banner,
  Card,
  ErrorState,
  Skeleton,
  StatusPill,
} from '../../design-system/components/index.js';
import { formatDateTime } from '../shared/formatters.js';

export function CompletedRecordPage() {
  const { requestId } = useParams();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['completion-record', requestId],
    queryFn: () => getCompletion(requestId),
  });

  if (isLoading) return <Skeleton className="h-80" />;
  if (error) return <ErrorState message={error.message} onRetry={refetch} />;

  return (
    <div className="space-y-5">
      <PageTitle
        title={`Completion Record — ${data.referenceNo}`}
        subtitle={`${data.formName} · ${data.formNoLabel}`}
        actions={
          <>
            <StatusPill tone="success" label="Completed" />
            <a
              href={data.pdfUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover"
            >
              Download official PDF
            </a>
            <Link
              to={`/student/requests/${requestId}`}
              className="inline-flex min-h-[44px] items-center rounded-md border border-border px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Back to request
            </Link>
          </>
        }
      />

      <Banner tone="success">
        Your clearance is complete. Present the downloaded PDF (with QR verification code) wherever
        clearance proof is required.
      </Banner>

      <Card title="Official clearance details">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-slate-500">Reference number</dt>
            <dd className="font-semibold text-slate-900">{data.referenceNo}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Student</dt>
            <dd className="font-medium text-slate-900">{data.studentName}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Completed at</dt>
            <dd className="font-medium text-slate-900">{formatDateTime(data.completedAt)}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Integrity hash (SHA-256)</dt>
            <dd className="font-mono text-xs text-slate-800">{data.hashShort}…</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs text-slate-500">Public QR verification link</dt>
            <dd className="truncate text-xs text-primary">
              <a href={data.verifyUrl} target="_blank" rel="noreferrer" className="hover:underline">
                {data.verifyUrl}
              </a>
            </dd>
          </div>
        </dl>
      </Card>

      <Card title="Recorded office approvals">
        <ol className="divide-y divide-border text-sm">
          {(data.approvals || []).map((a) => (
            <li key={`${a.sequenceNo}-${a.officeTitle}`} className="flex flex-wrap justify-between gap-2 py-2.5">
              <div>
                <p className="font-medium text-slate-900">
                  {a.sequenceNo}. {a.officeTitle}
                </p>
                <p className="text-xs text-slate-600">{a.approverName}</p>
              </div>
              <span className="text-xs text-slate-500">{formatDateTime(a.decidedAt)}</span>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
