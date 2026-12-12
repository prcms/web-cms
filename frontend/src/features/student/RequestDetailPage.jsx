import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getMyPayments, getMyRequest, cancelRequest } from '../../api/endpoints/requests.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Banner,
  Button,
  Card,
  Dialog,
  StatusPill,
  Tabs,
  Timeline,
  Skeleton,
  ErrorState,
} from '../../design-system/components/index.js';
import { RouteCard } from './components/RouteCard.jsx';
import { ReviewSummary } from './components/ReviewSummary.jsx';
import { formatDateTime } from '../shared/formatters.js';
import { statusTone } from '../shared/statusMaps.js';

const DETAIL_TABS = [
  { key: 'progress', label: 'Progress' },
  { key: 'details', label: 'Details' },
  { key: 'documents', label: 'Documents' },
  { key: 'history', label: 'History' },
];

export function RequestDetailPage() {
  const { requestId } = useParams();
  const { t } = useTranslation();
  const [tab, setTab] = useState('progress');
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const { data: req, isLoading, error, refetch } = useQuery({
    queryKey: ['my-request', requestId],
    queryFn: () => getMyRequest(requestId),
  });

  const { data: payments } = useQuery({
    queryKey: ['my-payments', requestId],
    queryFn: () => getMyPayments(requestId),
    enabled: req?.typeCode === 'LOST_ID',
  });

  if (isLoading) return <Skeleton className="h-72" />;
  if (error) return <ErrorState message={error.message} onRetry={refetch} />;

  async function handleCancel() {
    setCancelling(true);
    try {
      await cancelRequest(requestId, 'Cancelled by student');
      setCancelOpen(false);
      await refetch();
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="space-y-5">
      <PageTitle
        title={req.referenceNo || req.formName}
        subtitle={`${req.formName} · ${req.formNoLabel}`}
        actions={
          <>
            <StatusPill tone={statusTone(req.status)} label={t(`status.${req.status}`, req.status)} />
            {req.status === 'COMPLETED' && (
              <Link
                to={`/student/requests/${requestId}/record`}
                className="inline-flex min-h-[44px] items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover"
              >
                View completion record
              </Link>
            )}
            {req.typeCode === 'LOST_ID' && req.status !== 'DRAFT' && (
              <Link
                to={`/student/requests/${requestId}/gate`}
                className="inline-flex min-h-[44px] items-center rounded-md border border-border px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
              >
                Show at gate
              </Link>
            )}
            {payments?.some(
              (p) =>
                p.paymentCode === 'ID_REPLACEMENT' &&
                ['AWAITING_EVIDENCE', 'RETURNED'].includes(p.verificationStatus)
            ) && (
              <Link
                to={`/student/requests/${requestId}/payment/ID_REPLACEMENT`}
                className="inline-flex min-h-[44px] items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover"
              >
                Submit Payment 2
              </Link>
            )}
            {req.actions.canResubmit && (
              <Link
                to={`/student/requests/${requestId}/correct`}
                className="inline-flex min-h-[44px] items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover"
              >
                Correct & resubmit
              </Link>
            )}
            {req.actions.canCancel && (
              <Button variant="danger-outline" onClick={() => setCancelOpen(true)}>
                Cancel request
              </Button>
            )}
          </>
        }
      />

      {req.nextStep && <Banner tone={req.status === 'RETURNED' ? 'danger' : 'info'}>{req.nextStep}</Banner>}

      <Tabs items={DETAIL_TABS} activeKey={tab} onChange={setTab} />

      {tab === 'progress' && <RouteCard route={req.route} title="Clearance route progress" />}

      {tab === 'details' && <ReviewSummary request={req} />}

      {tab === 'documents' && (
        <Card title="Uploaded documents">
          {req.documents.length === 0 ? (
            <p className="text-sm text-slate-600">No supporting documents attached.</p>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {req.documents.map((doc) => (
                <li key={doc.fileId} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-medium text-slate-900">{doc.originalName}</p>
                    <p className="text-xs text-slate-500">
                      v{doc.versionNo} · Uploaded {formatDateTime(doc.uploadedAt)}
                    </p>
                  </div>
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-primary hover:underline"
                  >
                    Open
                  </a>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {tab === 'history' && (
        <Card title="Request history">
          <Timeline
            items={(req.history || []).map((h) => ({
              id: h.historyId,
              title: h.eventType,
              subtitle: [h.officeTitle, h.actorName].filter(Boolean).join(' · '),
              timestamp: formatDateTime(h.createdAt),
            }))}
          />
        </Card>
      )}

      <Dialog
        open={cancelOpen}
        title="Cancel this request?"
        onClose={() => setCancelOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setCancelOpen(false)}>
              Keep request
            </Button>
            <Button variant="danger" loading={cancelling} onClick={handleCancel}>
              Confirm cancel
            </Button>
          </>
        }
      >
        Cancelling is allowed only before any office has recorded a decision (DC-17).
      </Dialog>
    </div>
  );
}
