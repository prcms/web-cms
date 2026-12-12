import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  getCollegeRequest,
  listCollegeStaff,
  reassignTask,
  remindOffice,
} from '../../api/endpoints/college.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Banner,
  Button,
  Card,
  Dialog,
  ErrorState,
  Select,
  Skeleton,
  StatusPill,
  Textarea,
  Timeline,
} from '../../design-system/components/index.js';
import { formatDateTime } from '../shared/formatters.js';
import { statusTone } from '../shared/statusMaps.js';

export function CollegeRequestDetailPage() {
  const { requestId } = useParams();
  const { t } = useTranslation();
  const [remindTask, setRemindTask] = useState(null);
  const [reassignTarget, setReassignTarget] = useState(null);
  const [note, setNote] = useState('');
  const [officerId, setOfficerId] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const { data: req, isLoading, error, refetch } = useQuery({
    queryKey: ['college-request', requestId],
    queryFn: () => getCollegeRequest(requestId),
  });

  const { data: staff } = useQuery({
    queryKey: ['college-staff'],
    queryFn: listCollegeStaff,
    enabled: Boolean(reassignTarget),
  });

  if (isLoading) return <Skeleton className="h-80" />;
  if (error) return <ErrorState message={error.message} onRetry={refetch} />;

  const eligibleOfficers = (staff || []).filter(
    (s) => s.status === 'ACTIVE' && Number(s.officeId) === Number(reassignTarget?.officeId)
  );

  async function handleRemind() {
    setSaving(true);
    try {
      await remindOffice(remindTask.taskId, note.trim() || null);
      setRemindTask(null);
      setNote('');
      setFeedback('Reminder sent and logged in escalation history.');
      await refetch();
    } finally {
      setSaving(false);
    }
  }

  async function handleReassign() {
    if (!officerId) return;
    setSaving(true);
    try {
      await reassignTask(reassignTarget.taskId, {
        officerUserId: Number(officerId),
        note: note.trim() || null,
      });
      setReassignTarget(null);
      setOfficerId('');
      setNote('');
      setFeedback('Task reassigned and logged.');
      await refetch();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <PageTitle
        title={req.referenceNo}
        subtitle={`${req.studentName} (${req.studentNumber}) · ${req.formName}`}
        actions={
          <>
            <StatusPill tone={statusTone(req.status)} label={t(`status.${req.status}`, req.status)} />
            <Link
              to="/college/requests"
              className="inline-flex min-h-[44px] items-center rounded-md border border-border px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Back to requests
            </Link>
          </>
        }
      />

      <Banner tone="info">
        Supervisor view (DC-14, BR-007): Approve and Return controls are unavailable to College
        Administrators. Use Remind or Reassign to unblock delays. Cross-college tasks (Kennedy
        Library) support Remind only (FR-047).
      </Banner>

      {feedback && <Banner tone="success">{feedback}</Banner>}

      <Card title="Workflow stages & supervisor actions">
        <ol className="divide-y divide-border text-sm">
          {req.tasks.map((task) => (
            <li key={task.taskId} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="font-medium text-slate-900">
                  {task.sequenceNo}. {task.officeTitle}
                  {task.isCrossCollege && ' (Cross-college — Remind only)'}
                </p>
                <p className="text-xs text-slate-600">
                  Assigned officer: {task.assignedOfficerName || 'Office queue (unassigned)'}
                  {task.overdueAt ? ` · Overdue since ${formatDateTime(task.overdueAt)}` : ''}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill
                  tone={statusTone(task.taskStatus)}
                  label={t(`status.${task.taskStatus}`, task.taskStatus)}
                />
                {task.canRemind && (
                  <Button variant="secondary" size="sm" onClick={() => setRemindTask(task)}>
                    Send reminder
                  </Button>
                )}
                {task.canReassign && (
                  <Button variant="secondary" size="sm" onClick={() => setReassignTarget(task)}>
                    Reassign
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Card>

      <Card title="Escalation & reminder log">
        {req.escalations.length === 0 ? (
          <p className="text-sm text-slate-600">No reminders or reassignments recorded yet.</p>
        ) : (
          <Timeline
            items={req.escalations.map((e) => ({
              id: e.escalationId,
              title: e.kind,
              subtitle: [e.sentByName, e.note].filter(Boolean).join(' — '),
              timestamp: formatDateTime(e.createdAt),
            }))}
          />
        )}
      </Card>

      <Dialog
        open={Boolean(remindTask)}
        title={`Send reminder to ${remindTask?.officeTitle || ''}`}
        onClose={() => setRemindTask(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setRemindTask(null)}>
              Cancel
            </Button>
            <Button variant="primary" loading={saving} onClick={handleRemind}>
              Send reminder
            </Button>
          </>
        }
      >
        <Textarea
          id="remind-note"
          label="Optional note to office"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
        />
      </Dialog>

      <Dialog
        open={Boolean(reassignTarget)}
        title={`Reassign task — ${reassignTarget?.officeTitle || ''}`}
        onClose={() => setReassignTarget(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setReassignTarget(null)}>
              Cancel
            </Button>
            <Button variant="primary" loading={saving} disabled={!officerId} onClick={handleReassign}>
              Confirm reassign
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <Select
            id="reassign-officer"
            label="Active officer in this office"
            value={officerId}
            onChange={(e) => setOfficerId(e.target.value)}
            options={[
              { value: '', label: 'Select an officer…' },
              ...eligibleOfficers.map((o) => ({ value: String(o.userId), label: o.fullName })),
            ]}
          />
          <Textarea
            id="reassign-note"
            label="Reason / note (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
          />
        </div>
      </Dialog>
    </div>
  );
}
