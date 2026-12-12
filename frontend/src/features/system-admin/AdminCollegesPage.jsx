import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  createCollege,
  createCollegeAdministrator,
  listColleges,
} from '../../api/endpoints/admin.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Banner,
  Button,
  Card,
  DataTable,
  Dialog,
  Field,
  StatusPill,
} from '../../design-system/components/index.js';

export function AdminCollegesPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const [adminTarget, setAdminTarget] = useState(null);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [campus, setCampus] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminName, setAdminName] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [errMsg, setErrMsg] = useState(null);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-colleges'],
    queryFn: () => listColleges(),
  });

  async function handleCreateCollege(e) {
    e.preventDefault();
    setSaving(true);
    setErrMsg(null);
    try {
      await createCollege({ code, name, campus });
      setCreateOpen(false);
      setCode('');
      setName('');
      setCampus('');
      setFeedback('College registered.');
      await refetch();
    } catch (err) {
      setErrMsg(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateAdmin(e) {
    e.preventDefault();
    setSaving(true);
    setErrMsg(null);
    try {
      await createCollegeAdministrator(adminTarget.collegeId, {
        email: adminEmail,
        fullName: adminName,
      });
      setAdminTarget(null);
      setAdminEmail('');
      setAdminName('');
      setFeedback('College Administrator assigned.');
      await refetch();
    } catch (err) {
      setErrMsg(err.message);
    } finally {
      setSaving(false);
    }
  }

  const columns = [
    { key: 'code', label: 'Code' },
    { key: 'name', label: 'College / School' },
    { key: 'campus', label: 'Campus' },
    {
      key: 'collegeAdminName',
      label: 'College Administrator',
      render: (r) =>
        r.collegeAdminName || (
          <Button variant="secondary" size="sm" onClick={() => setAdminTarget(r)}>
            Assign admin
          </Button>
        ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <StatusPill tone={r.status === 'ACTIVE' ? 'success' : 'neutral'} label={r.status} />
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageTitle
        title="Colleges & Schools"
        subtitle="Register AAU colleges and assign one active College Administrator per college (FR-010, DC-13)."
        actions={
          <Button variant="primary" onClick={() => setCreateOpen(true)}>
            Register college
          </Button>
        }
      />
      {feedback && <Banner tone="success">{feedback}</Banner>}
      {errMsg && <Banner tone="danger">{errMsg}</Banner>}

      <Card>
        <DataTable
          columns={columns}
          rows={data || []}
          rowKey={(r) => r.collegeId}
          loading={isLoading}
          error={error?.message}
          onRetry={refetch}
        />
      </Card>

      <Dialog
        open={createOpen}
        title="Register college"
        onClose={() => setCreateOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" loading={saving} onClick={handleCreateCollege}>
              Save college
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreateCollege} className="space-y-3">
          <Field
            id="col-code"
            label="Short code"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="e.g. CBE"
          />
          <Field
            id="col-name"
            label="Official college name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Field
            id="col-campus"
            label="Campus (drives 6 Kilo Kennedy rule, DC-13)"
            required
            value={campus}
            onChange={(e) => setCampus(e.target.value)}
            placeholder="e.g. 6 Kilo or Arat Kilo"
          />
        </form>
      </Dialog>

      <Dialog
        open={Boolean(adminTarget)}
        title={`Create College Administrator — ${adminTarget?.code || ''}`}
        onClose={() => setAdminTarget(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setAdminTarget(null)}>
              Cancel
            </Button>
            <Button variant="primary" loading={saving} onClick={handleCreateAdmin}>
              Assign administrator
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreateAdmin} className="space-y-3">
          <Field
            id="ca-email"
            label="AAU email (@aau.edu.et)"
            type="email"
            required
            value={adminEmail}
            onChange={(e) => setAdminEmail(e.target.value)}
          />
          <Field
            id="ca-name"
            label="Full name"
            required
            value={adminName}
            onChange={(e) => setAdminName(e.target.value)}
          />
        </form>
      </Dialog>
    </div>
  );
}
