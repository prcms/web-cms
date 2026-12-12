import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  approveKnowledgeVersion,
  createKnowledgeDocument,
  getAiUsageSummary,
  listKnowledgeDocuments,
  retireKnowledgeVersion,
  retryKnowledgeIndexing,
} from '../../api/endpoints/admin.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Banner,
  Button,
  Card,
  DataTable,
  Dialog,
  Field,
  KpiTile,
  Select,
  StatusPill,
  Textarea,
} from '../../design-system/components/index.js';
import { formatDateTime } from '../shared/formatters.js';

function indexingTone(status) {
  if (status === 'INDEXED') return 'success';
  if (status === 'FAILED') return 'danger';
  if (status === 'PROCESSING' || status === 'UPLOADED') return 'warning';
  return 'neutral';
}

/**
 * AI Knowledge Management screen (UI-02, UC-52, FR-132 to FR-135, BR-075, Report Figure 7).
 * Strictly System Admin only. Only APPROVED + INDEXED documents are used by Gemini File Search.
 */
export function AiKnowledgePage() {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [approveTarget, setApproveTarget] = useState(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('POLICY');
  const [departmentLabel, setDepartmentLabel] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState(null);
  const [approvalRef, setApprovalRef] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [errMsg, setErrMsg] = useState(null);

  const { data: docs, isLoading, error, refetch } = useQuery({
    queryKey: ['ai-knowledge-docs'],
    queryFn: listKnowledgeDocuments,
  });
  const { data: usage, refetch: refetchUsage } = useQuery({
    queryKey: ['ai-usage-summary'],
    queryFn: getAiUsageSummary,
  });

  async function handleUpload(e) {
    e.preventDefault();
    if (!file) return;
    setBusy(true);
    setErrMsg(null);
    try {
      await createKnowledgeDocument({ title, category, departmentLabel, description }, file);
      setUploadOpen(false);
      setTitle('');
      setDepartmentLabel('');
      setDescription('');
      setFile(null);
      setMsg('Knowledge document uploaded (status: UPLOADED, pending approval).');
      await Promise.all([refetch(), refetchUsage()]);
    } catch (err) {
      setErrMsg(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleApprove(e) {
    e.preventDefault();
    if (!approveTarget) return;
    setBusy(true);
    setErrMsg(null);
    try {
      const res = await approveKnowledgeVersion(
        approveTarget.documentId,
        approveTarget.latestVersionId,
        approvalRef.trim()
      );
      setApproveTarget(null);
      setApprovalRef('');
      setMsg(`Version approved — indexing status: ${res.indexingStatus}.`);
      await Promise.all([refetch(), refetchUsage()]);
    } catch (err) {
      setErrMsg(err.message);
    } finally {
      setBusy(false);
    }
  }

  const columns = [
    {
      key: 'title',
      label: 'Document',
      render: (r) => (
        <div>
          <p className="font-medium text-slate-900">{r.title}</p>
          <p className="text-xs text-slate-500">
            {r.category} · v{r.latestVersionNo || 1}
            {r.approvalReference ? ` · Ref: ${r.approvalReference}` : ''}
          </p>
        </div>
      ),
    },
    {
      key: 'approvalStatus',
      label: 'Approval',
      render: (r) => (
        <StatusPill
          tone={r.approvalStatus === 'APPROVED' ? 'success' : 'warning'}
          label={r.approvalStatus || 'PENDING'}
        />
      ),
    },
    {
      key: 'indexingStatus',
      label: 'File Search status',
      render: (r) => (
        <div>
          <StatusPill tone={indexingTone(r.indexingStatus)} label={r.indexingStatus || 'UPLOADED'} />
          {r.indexingError && <p className="mt-1 text-xs text-status-danger">{r.indexingError}</p>}
        </div>
      ),
    },
    { key: 'indexedAt', label: 'Indexed at', render: (r) => formatDateTime(r.indexedAt) },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex flex-wrap gap-2">
          {r.approvalStatus === 'PENDING' && (
            <Button variant="primary" size="sm" onClick={() => setApproveTarget(r)}>
              Approve & Index
            </Button>
          )}
          {r.indexingStatus === 'FAILED' && (
            <Button
              variant="secondary"
              size="sm"
              onClick={async () => {
                await retryKnowledgeIndexing(r.documentId, r.latestVersionId);
                await refetch();
              }}
            >
              Retry index
            </Button>
          )}
          {r.indexingStatus !== 'ARCHIVED' && r.latestVersionId && (
            <Button
              variant="danger-outline"
              size="sm"
              onClick={async () => {
                await retireKnowledgeVersion(r.documentId, r.latestVersionId);
                setMsg('Version retired and removed from Gemini File Search.');
                await Promise.all([refetch(), refetchUsage()]);
              }}
            >
              Retire
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageTitle
        title="AI Knowledge Management"
        subtitle="Manage approved public AAU clearance documents indexed into Gemini File Search (UC-52, FR-132 to FR-135)."
        actions={
          <Button variant="primary" onClick={() => setUploadOpen(true)}>
            Upload official document
          </Button>
        }
      />

      <Banner tone="info" title="Public official documents only (BR-074, BR-075)">
        Never upload student records or personal data. Only versions that are both{' '}
        <strong>APPROVED</strong> and <strong>INDEXED</strong> are used to answer student questions.
        Retiring a version removes it from Gemini File Search.
      </Banner>

      {msg && <Banner tone="success">{msg}</Banner>}
      {errMsg && <Banner tone="danger">{errMsg}</Banner>}

      {usage && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiTile label="Indexed versions" value={usage.indexedVersions} tone="success" />
          <KpiTile label="Total assistant calls" value={usage.totalCalls} tone="info" />
          <KpiTile label="Failed calls" value={usage.failedCalls} tone="danger" />
          <KpiTile label="Total tokens (aggregate)" value={usage.totalTokens} tone="neutral" />
        </div>
      )}

      <Card title="Knowledge documents">
        <DataTable
          columns={columns}
          rows={docs || []}
          rowKey={(r) => r.documentId}
          loading={isLoading}
          error={error?.message}
          onRetry={refetch}
          emptyTitle="No knowledge documents yet"
          emptyDescription="Upload an official public AAU clearance policy or guide to begin."
        />
      </Card>

      <Dialog
        open={uploadOpen}
        title="Upload official knowledge document"
        onClose={() => setUploadOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setUploadOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" loading={busy} disabled={!file} onClick={handleUpload}>
              Upload
            </Button>
          </>
        }
      >
        <form onSubmit={handleUpload} className="space-y-3">
          <Field
            id="kd-title"
            label="Document title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. AAU Undergraduate Clearance Policy 2026"
          />
          <Select
            id="kd-cat"
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={[
              { value: 'POLICY', label: 'Policy' },
              { value: 'PROCEDURE', label: 'Procedure' },
              { value: 'FORM_GUIDE', label: 'Form guide' },
              { value: 'FAQ', label: 'FAQ' },
              { value: 'DEPARTMENT_GUIDE', label: 'Department guide' },
              { value: 'OTHER', label: 'Other' },
            ]}
          />
          <Field
            id="kd-dept"
            label="Responsible office / department (optional)"
            value={departmentLabel}
            onChange={(e) => setDepartmentLabel(e.target.value)}
          />
          <Textarea
            id="kd-desc"
            label="Short description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
          />
          <div>
            <label htmlFor="kd-file" className="block text-sm font-medium text-slate-700">
              File (PDF, DOCX, TXT, or Markdown — max 20 MB)
            </label>
            <input
              id="kd-file"
              type="file"
              accept=".pdf,.docx,.txt,.md"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="mt-1 block w-full text-sm text-slate-700"
            />
          </div>
        </form>
      </Dialog>

      <Dialog
        open={Boolean(approveTarget)}
        title={`Approve & index "${approveTarget?.title || ''}"`}
        onClose={() => setApproveTarget(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setApproveTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              loading={busy}
              disabled={approvalRef.trim().length < 3}
              onClick={handleApprove}
            >
              Approve & index to File Search
            </Button>
          </>
        }
      >
        <form onSubmit={handleApprove} className="space-y-3">
          <p className="text-sm text-slate-600">
            Confirm this document is an approved public AAU resource with zero personal data.
          </p>
          <Field
            id="kd-ref"
            label="Approval reference (min 3 characters)"
            required
            value={approvalRef}
            onChange={(e) => setApprovalRef(e.target.value)}
            placeholder="e.g. AAU-REG-2026-014"
          />
        </form>
      </Dialog>
    </div>
  );
}
