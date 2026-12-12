import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  commitImportBatch,
  getPlatformSettings,
  listImports,
  updatePlatformSettings,
  uploadImportCsv,
} from '../../api/endpoints/admin.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Banner,
  Button,
  Card,
  Checkbox,
  DataTable,
  ErrorState,
  Field,
  Select,
  Skeleton,
  StatusPill,
} from '../../design-system/components/index.js';
import { formatDateTime } from '../shared/formatters.js';

export function AdminSettingsPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: getPlatformSettings,
  });

  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);
  const [errMsg, setErrMsg] = useState(null);

  useEffect(() => {
    if (!data) return;
    setForm({
      activeYear: String(data.activeYear),
      activeSemesterLabel: data.activeSemesterLabel,
      withdrawalDeadline: data.withdrawalDeadline || '',
      reminderAfterDays: String(data.reminderAfterDays),
      overdueAfterDays: String(data.overdueAfterDays),
      emailRetryLimit: String(data.emailRetryLimit),
      lostIdFeeAmount: String(data.lostIdFeeAmount),
      lostIdPaymentAccount: data.lostIdPaymentAccount,
      chatbotEnabled: Boolean(data.ai?.enabled),
      chatbotPerStudentPerMinute: String(data.ai?.perStudentPerMinute ?? 3),
      chatbotPerStudentPerDay: String(data.ai?.perStudentPerDay ?? 30),
      chatbotRetentionDays: String(data.ai?.retentionDays ?? 180),
    });
  }, [data]);

  if (isLoading || !form) return <Skeleton className="h-80" />;
  if (error) return <ErrorState message={error.message} onRetry={refetch} />;

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    setErrMsg(null);
    try {
      await updatePlatformSettings({
        activeYear: Number(form.activeYear),
        activeSemesterLabel: form.activeSemesterLabel,
        withdrawalDeadline: form.withdrawalDeadline || undefined,
        reminderAfterDays: Number(form.reminderAfterDays),
        overdueAfterDays: Number(form.overdueAfterDays),
        emailRetryLimit: Number(form.emailRetryLimit),
        lostIdFeeAmount: Number(form.lostIdFeeAmount),
        lostIdPaymentAccount: form.lostIdPaymentAccount,
        chatbotEnabled: form.chatbotEnabled,
        chatbotPerStudentPerMinute: Number(form.chatbotPerStudentPerMinute),
        chatbotPerStudentPerDay: Number(form.chatbotPerStudentPerDay),
        chatbotRetentionDays: Number(form.chatbotRetentionDays),
      });
      setMsg('Platform settings saved and audited.');
      await refetch();
    } catch (err) {
      setErrMsg(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageTitle
        title="Platform Settings"
        subtitle="Academic calendar, reminder/overdue SLA thresholds, Lost ID defaults, and AI limits (SA-16, SA-17, BR-076)."
      />
      {msg && <Banner tone="success">{msg}</Banner>}
      {errMsg && <Banner tone="danger">{errMsg}</Banner>}

      <form onSubmit={handleSave} className="space-y-5">
        <Card title="Academic calendar & Lost ID defaults">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              id="set-year"
              label="Active academic year"
              type="number"
              value={form.activeYear}
              onChange={(e) => setForm({ ...form, activeYear: e.target.value })}
            />
            <Field
              id="set-sem"
              label="Semester label"
              value={form.activeSemesterLabel}
              onChange={(e) => setForm({ ...form, activeSemesterLabel: e.target.value })}
            />
            <Field
              id="set-deadline"
              label="Withdrawal deadline"
              type="date"
              value={form.withdrawalDeadline}
              onChange={(e) => setForm({ ...form, withdrawalDeadline: e.target.value })}
            />
            <Field
              id="set-fee"
              label="Default Lost ID fee (ETB)"
              type="number"
              value={form.lostIdFeeAmount}
              onChange={(e) => setForm({ ...form, lostIdFeeAmount: e.target.value })}
            />
            <div className="sm:col-span-2">
              <Field
                id="set-account"
                label="Default Lost ID payment account"
                value={form.lostIdPaymentAccount}
                onChange={(e) => setForm({ ...form, lostIdPaymentAccount: e.target.value })}
              />
            </div>
          </div>
        </Card>

        <Card title="Reminders, overdue escalation & email retries (BR-066)">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field
              id="set-rem"
              label="Remind after (days)"
              type="number"
              min="1"
              value={form.reminderAfterDays}
              onChange={(e) => setForm({ ...form, reminderAfterDays: e.target.value })}
            />
            <Field
              id="set-over"
              label="Overdue after (days)"
              type="number"
              min="2"
              value={form.overdueAfterDays}
              onChange={(e) => setForm({ ...form, overdueAfterDays: e.target.value })}
            />
            <Field
              id="set-retry"
              label="Email retry limit"
              type="number"
              min="1"
              value={form.emailRetryLimit}
              onChange={(e) => setForm({ ...form, emailRetryLimit: e.target.value })}
            />
          </div>
        </Card>

        <Card title="AI Clearance Assistant limits & retention (BR-076)">
          <div className="space-y-4">
            <Checkbox
              id="set-ai-on"
              label="Enable AI Clearance Assistant panel for students"
              checked={form.chatbotEnabled}
              onChange={(v) => setForm({ ...form, chatbotEnabled: v })}
            />
            <div className="grid gap-4 sm:grid-cols-3">
              <Field
                id="set-ai-min"
                label="Per student / min"
                type="number"
                min="1"
                value={form.chatbotPerStudentPerMinute}
                onChange={(e) => setForm({ ...form, chatbotPerStudentPerMinute: e.target.value })}
              />
              <Field
                id="set-ai-day"
                label="Per student / day"
                type="number"
                min="1"
                value={form.chatbotPerStudentPerDay}
                onChange={(e) => setForm({ ...form, chatbotPerStudentPerDay: e.target.value })}
              />
              <Field
                id="set-ai-ret"
                label="Conversation retention (days)"
                type="number"
                min="7"
                value={form.chatbotRetentionDays}
                onChange={(e) => setForm({ ...form, chatbotRetentionDays: e.target.value })}
              />
            </div>
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" variant="primary" loading={saving}>
            Save platform settings
          </Button>
        </div>
      </form>
    </div>
  );
}

export function AdminImportPage() {
  const [dataset, setDataset] = useState('STUDENTS');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [errMsg, setErrMsg] = useState(null);

  const { data: history, isLoading, refetch } = useQuery({
    queryKey: ['admin-imports'],
    queryFn: listImports,
  });

  async function handleValidate(e) {
    e.preventDefault();
    if (!file) return;
    setBusy(true);
    setErrMsg(null);
    try {
      const res = await uploadImportCsv(dataset, file);
      setPreview(res);
      await refetch();
    } catch (err) {
      setErrMsg(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleCommit() {
    if (!preview?.batchId) return;
    setBusy(true);
    setErrMsg(null);
    try {
      const committed = await commitImportBatch(preview.batchId);
      setPreview({ ...preview, status: committed.status, committed: committed.committed });
      await refetch();
    } catch (err) {
      setErrMsg(err.message);
    } finally {
      setBusy(false);
    }
  }

  const columns = [
    { key: 'dataset', label: 'Dataset' },
    { key: 'fileName', label: 'File' },
    { key: 'totalRows', label: 'Rows' },
    { key: 'validRows', label: 'Valid' },
    { key: 'errorRows', label: 'Errors' },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <StatusPill tone={r.status === 'IMPORTED' ? 'success' : 'info'} label={r.status} />
      ),
    },
    { key: 'createdAt', label: 'Uploaded', render: (r) => formatDateTime(r.createdAt) },
  ];

  return (
    <div className="space-y-5">
      <PageTitle
        title="Data Import (CSV)"
        subtitle="Validate and import colleges, departments, programs, or students (incl. sponsorship_status & academic_status, SA-20, FR-053)."
      />
      {errMsg && <Banner tone="danger">{errMsg}</Banner>}

      <Card title="Upload & validate CSV">
        <form onSubmit={handleValidate} className="grid gap-4 sm:grid-cols-3">
          <Select
            id="imp-dataset"
            label="Dataset"
            value={dataset}
            onChange={(e) => setDataset(e.target.value)}
            options={[
              { value: 'STUDENTS', label: 'Students' },
              { value: 'COLLEGES', label: 'Colleges' },
              { value: 'DEPARTMENTS', label: 'Departments' },
              { value: 'PROGRAMS', label: 'Programs' },
            ]}
          />
          <div className="sm:col-span-2">
            <label htmlFor="imp-file" className="block text-sm font-medium text-slate-700">
              CSV file
            </label>
            <input
              id="imp-file"
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="mt-1 block w-full text-sm text-slate-700 file:mr-3 file:min-h-[44px] file:rounded-md file:border file:border-border file:bg-slate-50 file:px-3"
            />
          </div>
          <div className="sm:col-span-3 flex gap-3">
            <Button type="submit" variant="primary" loading={busy} disabled={!file}>
              Validate CSV
            </Button>
            {preview?.status === 'VALIDATED' && preview.validRows > 0 && (
              <Button type="button" variant="secondary" loading={busy} onClick={handleCommit}>
                Commit {preview.validRows} valid row(s)
              </Button>
            )}
          </div>
        </form>

        {preview && (
          <div className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
            <p className="font-medium text-slate-900">
              Batch #{preview.batchId} — {preview.status}: {preview.validRows} valid /{' '}
              {preview.errorRows} error(s) of {preview.totalRows} row(s).
            </p>
            {preview.errors?.length > 0 && (
              <ul className="list-disc pl-5 text-xs text-status-danger">
                {preview.errors.slice(0, 10).map((er, i) => (
                  <li key={`${er.rowNo}-${i}`}>
                    Row {er.rowNo} ({er.fieldName}): {er.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </Card>

      <Card title="Recent import batches">
        <DataTable
          columns={columns}
          rows={history || []}
          rowKey={(r) => r.batchId}
          loading={isLoading}
        />
      </Card>
    </div>
  );
}
