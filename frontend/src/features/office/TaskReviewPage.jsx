import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  approveTask,
  getReturnOptions,
  getTaskReview,
  returnPaymentEvidence,
  returnTask,
  verifyPaymentAndApprove,
} from '../../api/endpoints/office.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Banner,
  Button,
  Card,
  Checkbox,
  Dialog,
  ErrorState,
  RouteDots,
  Select,
  Skeleton,
  StatusPill,
  Textarea,
} from '../../design-system/components/index.js';
import { formatDateTime } from '../shared/formatters.js';
import { statusTone } from '../shared/statusMaps.js';

function humanizeKey(key) {
  return String(key)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function TaskReviewPage() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [checkedItems, setCheckedItems] = useState({});
  const [approveOpen, setApproveOpen] = useState(false);
  const [approveNote, setApproveNote] = useState('');
  const [returnOpen, setReturnOpen] = useState(false);
  const [reasonCategoryId, setReasonCategoryId] = useState('');
  const [reason, setReason] = useState('');
  const [returnNote, setReturnNote] = useState('');
  const [selectedCorrectIds, setSelectedCorrectIds] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [showPhoto, setShowPhoto] = useState(false);

  const { data: task, isLoading, error, refetch } = useQuery({
    queryKey: ['office-task', taskId],
    queryFn: () => getTaskReview(taskId),
  });

  const { data: returnOptions } = useQuery({
    queryKey: ['return-options', taskId],
    queryFn: () => getReturnOptions(taskId),
    enabled: returnOpen,
  });

  if (isLoading) return <Skeleton className="h-96" />;
  if (error) return <ErrorState message={error.message} onRetry={refetch} />;

  const fieldEntries = Object.entries(task.visibleFields || {});
  const isRegistrar = task.officeTypeCode === 'REGISTRAR';

  function toggleCorrectItem(id) {
    setSelectedCorrectIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleApprove() {
    setSubmitting(true);
    setActionError(null);
    try {
      const approveFn = task.requiresPaymentVerification ? verifyPaymentAndApprove : approveTask;
      const result = await approveFn(taskId, {
        internalNote: approveNote.trim() || null,
      });
      setApproveOpen(false);
      navigate(`/office/tasks/${taskId}/decided`, {
        replace: true,
        state: {
          decision: 'APPROVED',
          referenceNo: task.referenceNo,
          requestStatus: result.requestStatus,
          completed: result.completed,
          requestId: result.requestId ?? task.requestId,
        },
      });
    } catch (err) {
      setActionError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReturn() {
    if (reason.trim().length < 1) {
      setActionError('A written return reason is required (BR-029).');
      return;
    }
    const items = returnOptions?.correctItems || [];
    const chosenIds =
      selectedCorrectIds.length > 0
        ? selectedCorrectIds
        : items[0]
          ? [items[0].itemId]
          : [];
    if (chosenIds.length === 0) {
      setActionError('Select at least one item the student must correct (DC-31).');
      return;
    }

    setSubmitting(true);
    setActionError(null);
    try {
      const returnFn = task.requiresPaymentVerification ? returnPaymentEvidence : returnTask;
      const result = await returnFn(taskId, {
        reasonCategoryId: reasonCategoryId ? Number(reasonCategoryId) : null,
        reason: reason.trim(),
        internalNote: returnNote.trim() || null,
        correctItemIds: chosenIds,
      });
      setReturnOpen(false);
      navigate(`/office/tasks/${taskId}/decided`, {
        replace: true,
        state: {
          decision: 'RETURNED',
          referenceNo: task.referenceNo,
          requestStatus: result.requestStatus,
          completed: false,
          requestId: task.requestId,
        },
      });
    } catch (err) {
      setActionError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      <PageTitle
        title={`${task.referenceNo} — ${task.officeTitle}`}
        subtitle={`${task.formName} · ${task.formNoLabel} · Round ${task.roundNo}`}
        actions={
          <>
            <StatusPill
              tone={statusTone(task.displayState)}
              label={t(`status.${task.displayState}`, task.displayState)}
            />
            <Link
              to="/office/tasks"
              className="inline-flex min-h-[44px] items-center rounded-md border border-border px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Back to queue
            </Link>
          </>
        }
      />

      {task.ownershipNotice && (
        <Banner tone="info" title="Cross-college review (KEN-03)">
          {task.ownershipNotice}
        </Banner>
      )}

      {(task.officeTypeCode === 'FACULTY_ADVISOR' || task.officeTypeCode === 'ASSOCIATE_DEAN') &&
        (task.visibleFields?.clearance_trigger || task.visibleFields?.thesis_status) && (
          <Card
            title="Academic & postgraduate standing (ADV-01)"
            description="Key academic details for Faculty Advisor / Associate Dean review."
          >
            <dl className="grid gap-3 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs text-slate-500">Clearance trigger</dt>
                <dd className="font-medium text-slate-900">
                  {task.visibleFields.clearance_trigger || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Effective date</dt>
                <dd className="font-medium text-slate-900">
                  {task.visibleFields.trigger_date || task.visibleFields.last_class_date || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Thesis status</dt>
                <dd className="font-medium text-slate-900">
                  {task.visibleFields.thesis_status || '—'}
                </dd>
              </div>
            </dl>
          </Card>
        )}

      {task.actions?.blockedReason && (
        <Banner tone="warning" title="Waiting for earlier offices">
          {task.actions.blockedReason}
        </Banner>
      )}

      {actionError && <Banner tone="danger">{actionError}</Banner>}

      {task.precedingRoute?.length > 0 && (
        <Card title="Earlier stages on this route (read-only)">
          <RouteDots steps={task.precedingRoute} showLabels />
        </Card>
      )}

      {task.requiresPaymentVerification && task.payment && (
        <Card
          title={task.payment.label}
          description="Verify payment details and uploaded receipt independently (BR-039, BR-045)."
          actions={
            <StatusPill
              tone={statusTone(task.payment.verificationStatus)}
              label={task.payment.verificationStatus}
            />
          }
        >
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-slate-500">Expected fee</dt>
              <dd className="font-medium text-slate-900">
                {task.payment.expectedAmount ? `${task.payment.expectedAmount} ETB` : '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Amount entered</dt>
              <dd className="font-medium text-slate-900">
                {task.payment.amountEntered ? `${task.payment.amountEntered} ETB` : '—'}
              </dd>
            </div>
            {task.payment.paymentCode === 'WOREDA_POLICE' ? (
              <>
                <div>
                  <dt className="text-xs text-slate-500">Police receipt No.</dt>
                  <dd className="font-medium text-slate-900">{task.payment.receiptNo || '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Police station</dt>
                  <dd className="font-medium text-slate-900">{task.payment.station || '—'}</dd>
                </div>
              </>
            ) : (
              <>
                <div>
                  <dt className="text-xs text-slate-500">Transaction ID</dt>
                  <dd className="font-mono text-xs font-semibold text-slate-900">
                    {task.payment.transactionId || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Payment date</dt>
                  <dd className="font-medium text-slate-900">{task.payment.paymentDate || '—'}</dd>
                </div>
              </>
            )}
          </dl>

          {task.payment.files?.length > 0 && (
            <div className="mt-4 border-t border-border pt-3">
              <p className="text-xs font-medium text-slate-600">
                Receipt files (opening a receipt is logged in your Access Log)
              </p>
              <ul className="mt-1 divide-y divide-border text-sm">
                {task.payment.files.map((f) => (
                  <li key={f.fileId} className="flex items-center justify-between py-2">
                    <span>
                      v{f.versionNo} · {f.originalName} {!f.isCurrent && '(superseded)'}
                    </span>
                    <a
                      href={f.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-primary hover:underline"
                    >
                      Open receipt
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {task.studentPhotoUrl && (
            <div className="mt-4 border-t border-border pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-slate-600">
                  Student photo access is restricted to Campus Police and writes a `record_view_log`
                  entry (FR-113).
                </p>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowPhoto((v) => !v)}
                >
                  {showPhoto ? 'Hide student photo' : 'View student photo (logged)'}
                </Button>
              </div>
              {showPhoto && (
                <div className="mt-3">
                  <img
                    src={task.studentPhotoUrl}
                    alt="Student record"
                    className="h-32 w-32 rounded-md border border-border object-cover"
                  />
                </div>
              )}
            </div>
          )}
        </Card>
      )}

      <Card
        title="Request details visible to your office"
        description={
          isRegistrar
            ? 'Registrar final review has access to the full request record.'
            : 'Data minimisation (FR-029): only fields needed for your office decision are shown.'
        }
      >
        {fieldEntries.length === 0 ? (
          <p className="text-sm text-slate-600">No form fields are configured for this stage.</p>
        ) : (
          <dl className="grid gap-3 sm:grid-cols-2">
            {fieldEntries.map(([key, val]) => (
              <div key={key} className="rounded-md bg-slate-50 p-3">
                <dt className="text-xs font-medium text-slate-500">{humanizeKey(key)}</dt>
                <dd className="mt-0.5 text-sm text-slate-900">
                  {val === null || val === undefined || val === '' ? '—' : String(val)}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </Card>

      <Card title="Supporting documents">
        {task.documents.length === 0 ? (
          <p className="text-sm text-slate-600">No supporting documents uploaded.</p>
        ) : (
          <ul className="divide-y divide-border text-sm">
            {task.documents.map((doc) => (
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

      {task.checklist?.length > 0 && (
        <Card
          title="Verification checklist"
          description="Helper items to verify before recording your decision."
        >
          <div className="space-y-2">
            {task.checklist.map((item) => (
              <Checkbox
                key={item.checklistItemId}
                id={`chk-${item.checklistItemId}`}
                label={`${item.label}${item.isOptional ? ' (optional)' : ''}`}
                checked={Boolean(checkedItems[item.checklistItemId])}
                onChange={(v) =>
                  setCheckedItems((prev) => ({ ...prev, [item.checklistItemId]: v }))
                }
              />
            ))}
          </div>
        </Card>
      )}

      <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-4">
        <Button
          variant="danger-outline"
          disabled={!task.actions?.canReturn}
          onClick={() => {
            setActionError(null);
            setReturnOpen(true);
          }}
        >
          Return for correction
        </Button>
        <Button
          variant="approve"
          disabled={!task.actions?.canApprove}
          onClick={() => {
            setActionError(null);
            setApproveOpen(true);
          }}
        >
          {task.requiresPaymentVerification
            ? isRegistrar
              ? 'Verify Payment 2 & Complete'
              : 'Verify Police Receipt & Approve'
            : isRegistrar
              ? 'Approve & Complete Clearance'
              : 'Approve'}
        </Button>
      </div>

      {/* Approve confirmation dialog (OFF-05) */}
      <Dialog
        open={approveOpen}
        title={isRegistrar ? 'Confirm final Registrar approval?' : 'Confirm office approval?'}
        onClose={() => setApproveOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setApproveOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" loading={submitting} onClick={handleApprove}>
              {isRegistrar ? 'Complete clearance' : 'Confirm approval'}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p>
            {isRegistrar
              ? 'Recording final Registrar approval will mark this clearance COMPLETED, generate the official PDF with QR code, and notify the student and College Administrator.'
              : 'Approving this stage is permanent for the current round and activates the next office on the route.'}
          </p>
          <Textarea
            id="approve-internal-note"
            label="Internal office note (optional — not visible to student)"
            value={approveNote}
            onChange={(e) => setApproveNote(e.target.value)}
            rows={3}
          />
        </div>
      </Dialog>

      {/* Return dialog (OFF-06, DC-31) */}
      <Dialog
        open={returnOpen}
        title="Return request to student"
        onClose={() => setReturnOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setReturnOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" loading={submitting} onClick={handleReturn}>
              Confirm return
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {actionError && <Banner tone="danger">{actionError}</Banner>}
          {returnOptions?.reasonCategories?.length > 0 && (
            <Select
              id="return-reason-category"
              label="Return category (optional)"
              value={reasonCategoryId}
              onChange={(e) => setReasonCategoryId(e.target.value)}
              options={[
                { value: '', label: 'Select a category…' },
                ...returnOptions.reasonCategories.map((c) => ({
                  value: String(c.categoryId),
                  label: c.label,
                })),
              ]}
            />
          )}

          <Textarea
            id="return-reason"
            label="Reason shown to student (required)"
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain clearly what must be corrected before resubmission."
            rows={3}
          />

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-slate-800">
              Items student must correct (required)
            </legend>
            {(returnOptions?.correctItems || []).length === 0 ? (
              <p className="text-xs text-slate-500">Loading correctable items…</p>
            ) : (
              returnOptions.correctItems.map((item) => (
                <Checkbox
                  key={item.itemId}
                  id={`corr-${item.itemId}`}
                  label={item.label}
                  checked={selectedCorrectIds.includes(item.itemId)}
                  onChange={() => toggleCorrectItem(item.itemId)}
                />
              ))
            )}
          </fieldset>

          <Textarea
            id="return-internal-note"
            label="Internal office note (optional — not visible to student)"
            value={returnNote}
            onChange={(e) => setReturnNote(e.target.value)}
            rows={2}
          />
        </div>
      </Dialog>
    </div>
  );
}
