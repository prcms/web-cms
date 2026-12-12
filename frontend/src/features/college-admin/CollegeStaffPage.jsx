import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  createCollegeOfficer,
  deactivateCollegeOfficer,
  listCollegeOffices,
  listCollegeStaff,
} from '../../api/endpoints/college.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Banner,
  Button,
  Card,
  DataTable,
  Dialog,
  Field,
  Select,
  StatusPill,
} from '../../design-system/components/index.js';

export function CollegeStaffPage() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [officeId, setOfficeId] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [errMsg, setErrMsg] = useState(null);

  const { data: staff, isLoading, error, refetch } = useQuery({
    queryKey: ['college-staff'],
    queryFn: listCollegeStaff,
  });
  const { data: offices } = useQuery({
    queryKey: ['college-offices'],
    queryFn: listCollegeOffices,
    enabled: open,
  });

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true);
    setErrMsg(null);
    try {
      await createCollegeOfficer({
        email: email.trim(),
        fullName: fullName.trim(),
        officeId: Number(officeId),
        validUntil: validUntil || null,
      });
      setOpen(false);
      setEmail('');
      setFullName('');
      setOfficeId('');
      setValidUntil('');
      setFeedback('Officer assigned to office.');
      await refetch();
    } catch (err) {
      setErrMsg(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeactivate(userId) {
    setErrMsg(null);
    try {
      await deactivateCollegeOfficer(userId);
      setFeedback('Officer assignment deactivated.');
      await refetch();
    } catch (err) {
      setErrMsg(err.message);
    }
  }

  const columns = [
    {
      key: 'fullName',
      label: 'Officer',
      render: (r) => (
        <div>
          <p className="font-medium text-slate-900">{r.fullName}</p>
          <p className="text-xs text-slate-500">{r.email}</p>
        </div>
      ),
    },
    { key: 'officeTitle', label: 'Office' },
    { key: 'roleTitle', label: 'Role' },
    { key: 'validUntil', label: 'Valid until', render: (r) => r.validUntil || 'No expiry' },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <StatusPill tone={r.status === 'ACTIVE' ? 'success' : 'neutral'} label={r.status} />
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) =>
        r.status === 'ACTIVE' ? (
          <Button variant="danger-outline" size="sm" onClick={() => handleDeactivate(r.userId)}>
            Deactivate
          </Button>
        ) : (
          '—'
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageTitle
        title="Staff & Assignments"
        subtitle="Assign @aau.edu.et officers to your college offices (FR-042 enforced)."
        actions={
          <Button variant="primary" onClick={() => setOpen(true)}>
            Add officer
          </Button>
        }
      />
      {feedback && <Banner tone="success">{feedback}</Banner>}
      {errMsg && <Banner tone="danger">{errMsg}</Banner>}

      <Card>
        <DataTable
          columns={columns}
          rows={staff || []}
          rowKey={(r) => r.assignmentId}
          loading={isLoading}
          error={error?.message}
          onRetry={refetch}
          emptyTitle="No staff assigned"
          emptyDescription="Add college officers above."
        />
      </Card>

      <Dialog
        open={open}
        title="Add college officer"
        onClose={() => setOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" loading={saving} onClick={handleCreate}>
              Assign officer
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreate} className="space-y-3">
          {errMsg && <Banner tone="danger">{errMsg}</Banner>}
          <Field
            id="staff-email"
            label="AAU institutional email (@aau.edu.et)"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@aau.edu.et"
          />
          <Field
            id="staff-name"
            label="Full name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
          <Select
            id="staff-office"
            label="Office (determines role automatically)"
            required
            value={officeId}
            onChange={(e) => setOfficeId(e.target.value)}
            options={[
              { value: '', label: 'Select an active office…' },
              ...(offices || [])
                .filter((o) => o.status === 'ACTIVE')
                .map((o) => ({ value: String(o.officeId), label: o.title })),
            ]}
          />
          <Field
            id="staff-until"
            label="Valid until (optional)"
            type="date"
            value={validUntil}
            onChange={(e) => setValidUntil(e.target.value)}
          />
        </form>
      </Dialog>
    </div>
  );
}
