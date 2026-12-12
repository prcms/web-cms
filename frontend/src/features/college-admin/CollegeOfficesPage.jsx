import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  createCollegeOffice,
  deactivateCollegeOffice,
  listCollegeDepartments,
  listCollegeOffices,
  listOfficeTypesLookup,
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

export function CollegeOfficesPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const [officeTypeId, setOfficeTypeId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [title, setTitle] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [errMsg, setErrMsg] = useState(null);

  const { data: offices, isLoading, error, refetch } = useQuery({
    queryKey: ['college-offices'],
    queryFn: listCollegeOffices,
  });
  const { data: officeTypes } = useQuery({
    queryKey: ['office-types'],
    queryFn: listOfficeTypesLookup,
    enabled: createOpen,
  });
  const { data: departments } = useQuery({
    queryKey: ['college-departments'],
    queryFn: listCollegeDepartments,
    enabled: createOpen,
  });

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true);
    setErrMsg(null);
    try {
      await createCollegeOffice({
        officeTypeId: Number(officeTypeId),
        departmentId: departmentId ? Number(departmentId) : null,
        title: title.trim(),
      });
      setCreateOpen(false);
      setTitle('');
      setOfficeTypeId('');
      setDepartmentId('');
      setFeedback('College office created.');
      await refetch();
    } catch (err) {
      setErrMsg(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeactivate(officeId) {
    setErrMsg(null);
    setFeedback(null);
    try {
      await deactivateCollegeOffice(officeId);
      setFeedback('Office deactivated.');
      await refetch();
    } catch (err) {
      setErrMsg(err.message);
    }
  }

  const columns = [
    { key: 'title', label: 'Office title' },
    { key: 'officeTypeCode', label: 'Type' },
    { key: 'departmentName', label: 'Department', render: (r) => r.departmentName || 'College-wide' },
    { key: 'officerCount', label: 'Officers' },
    { key: 'openTasks', label: 'Open tasks' },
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
          <Button variant="danger-outline" size="sm" onClick={() => handleDeactivate(r.officeId)}>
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
        title="College Offices"
        subtitle="Manage all clearing offices owned by your college (DC-12)."
        actions={
          <Button variant="primary" onClick={() => setCreateOpen(true)}>
            Add college office
          </Button>
        }
      />

      {feedback && <Banner tone="success">{feedback}</Banner>}
      {errMsg && <Banner tone="danger">{errMsg}</Banner>}

      <Card>
        <DataTable
          columns={columns}
          rows={offices || []}
          rowKey={(r) => r.officeId}
          loading={isLoading}
          error={error?.message}
          onRetry={refetch}
          emptyTitle="No offices configured"
          emptyDescription="Add your first college office above."
        />
      </Card>

      <Dialog
        open={createOpen}
        title="Create college office"
        onClose={() => setCreateOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" loading={saving} onClick={handleCreate}>
              Create office
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreate} className="space-y-3">
          <Select
            id="office-type"
            label="Office type"
            required
            value={officeTypeId}
            onChange={(e) => setOfficeTypeId(e.target.value)}
            options={[
              { value: '', label: 'Select office type…' },
              ...(officeTypes || []).map((ot) => ({
                value: String(ot.officeTypeId),
                label: ot.defaultTitle,
              })),
            ]}
          />
          <Select
            id="office-dept"
            label="Department (optional — for department offices)"
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
            options={[
              { value: '', label: 'College-wide' },
              ...(departments || []).map((d) => ({
                value: String(d.departmentId),
                label: d.name,
              })),
            ]}
          />
          <Field
            id="office-title"
            label="Display title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. CNCS Library Office"
          />
        </form>
      </Dialog>
    </div>
  );
}
