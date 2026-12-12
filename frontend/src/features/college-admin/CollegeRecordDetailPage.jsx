import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { getCollegeRecord, markRecordFiled } from '../../api/endpoints/college.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Banner,
  Button,
  Card,
  ErrorState,
  Skeleton,
  StatusPill,
} from '../../design-system/components/index.js';
import { formatDateTime } from '../shared/formatters.js';

export function CollegeRecordDetailPage() {
  const { recordId } = useParams();
  const [filing, setFiling] = useState(false);

  const { data: rec, isLoading, error, refetch } = useQuery({
    queryKey: ['college-record', recordId],
    queryFn: () => getCollegeRecord(recordId),
  });

  if (isLoading) return <Skeleton className="h-72" />;
  if (error) return <ErrorState message={error.message} onRetry={refetch} />;

  async function handleFile() {
    setFiling(true);
    try {
      await markRecordFiled(recordId);
      await refetch();
    } finally {
      setFiling(false);
    }
  }

  return (
    <div className="space-y-5">
      <PageTitle
        title={rec.referenceNo}
        subtitle={`${rec.formName} · ${rec.formNoLabel}`}
        actions={
          <>
            <StatusPill
              tone={rec.recordState === 'FILED' ? 'success' : 'info'}
              label={rec.recordState}
            />
            {rec.recordState === 'NEW' && (
              /* DC-15: primary-blue / secondary button, never green; request status remains COMPLETED */
              <Button variant="primary" loading={filing} onClick={handleFile}>
                Mark as filed
              </Button>
            )}
            <a
              href={rec.pdfUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-md border border-border px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Download PDF
            </a>
            <Link
              to="/college/records"
              className="inline-flex min-h-[44px] items-center rounded-md border border-border px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Back
            </Link>
          </>
        }
      />

      <Banner tone="info">
        Filing records receipt in your college archive (BR-053). The clearance request status
        remains <strong>{rec.requestStatus}</strong>.
      </Banner>

      <Card title="Record summary">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-slate-500">Student</dt>
            <dd className="font-medium text-slate-900">
              {rec.studentName} ({rec.studentNumber})
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Completed at</dt>
            <dd className="font-medium text-slate-900">{formatDateTime(rec.completedAt)}</dd>
          </div>
          {rec.filedAt && (
            <div>
              <dt className="text-xs text-slate-500">Filed at</dt>
              <dd className="font-medium text-slate-900">{formatDateTime(rec.filedAt)}</dd>
            </div>
          )}
        </dl>
      </Card>
    </div>
  );
}
