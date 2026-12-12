import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  deactivateUser,
  getRoleMatrix,
  listCrossCollegeScopes,
  listDisplayTitles,
  listGlobalAudit,
  listStaffUsers,
  listWorkflows,
  setDisplayTitle,
} from '../../api/endpoints/admin.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Banner,
  Button,
  Card,
  DataTable,
  Field,
  Pagination,
  SearchInput,
  StatusPill,
} from '../../design-system/components/index.js';
import { formatDateTime } from '../shared/formatters.js';

export function AdminUsersPage() {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-users', q, page],
    queryFn: () => listStaffUsers({ q, page, pageSize: 20 }),
  });

  const columns = [
    {
      key: 'fullName',
      label: 'Staff member',
      render: (r) => (
        <div>
          <p className="font-medium text-slate-900">{r.fullName}</p>
          <p className="text-xs text-slate-500">{r.email}</p>
        </div>
      ),
    },
    { key: 'roles', label: 'Active roles' },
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
          <Button
            variant="danger-outline"
            size="sm"
            onClick={async () => {
              await deactivateUser(r.userId);
              await refetch();
            }}
          >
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
        title="Users & Roles"
        subtitle="Staff accounts only (student records are managed via CSV Data Import, SA-07)."
      />
      <Card>
        <div className="space-y-4">
          <div className="max-w-md">
            <SearchInput
              value={q}
              onChange={(v) => {
                setQ(v);
                setPage(1);
              }}
              placeholder="Search staff name or email"
            />
          </div>
          <DataTable
            columns={columns}
            rows={data?.items || []}
            rowKey={(r) => r.userId}
            loading={isLoading}
            error={error?.message}
            onRetry={refetch}
          />
          {data && (
            <Pagination
              page={data.page}
              pageSize={data.pageSize}
              total={data.total}
              onPageChange={setPage}
            />
          )}
        </div>
      </Card>
    </div>
  );
}

export function AdminRolesPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-roles'],
    queryFn: getRoleMatrix,
  });

  const columns = [
    { key: 'roleCode', label: 'Role ID (immutable)' },
    { key: 'defaultTitle', label: 'Default title' },
    {
      key: 'isApproving',
      label: 'Approving',
      render: (r) => (
        <StatusPill tone={r.isApproving ? 'info' : 'neutral'} label={r.isApproving ? 'Yes' : 'No'} />
      ),
    },
    {
      key: 'permissions',
      label: 'Permissions',
      render: (r) => (r.permissions || []).map((p) => p.code).join(', ') || '—',
    },
  ];

  return (
    <div className="space-y-5">
      <PageTitle
        title="Roles & Permissions"
        subtitle="Read-only pilot role permission matrix (SA-10; matrix editor is post-pilot)."
      />
      <Card>
        <DataTable
          columns={columns}
          rows={data || []}
          rowKey={(r) => r.roleId}
          loading={isLoading}
          error={error?.message}
          onRetry={refetch}
        />
      </Card>
    </div>
  );
}

export function AdminTitlesPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-titles'],
    queryFn: listDisplayTitles,
  });
  const [drafts, setDrafts] = useState({});
  const [savedMsg, setSavedMsg] = useState(null);

  const columns = [
    { key: 'roleCode', label: 'Role code' },
    { key: 'defaultTitle', label: 'Default title' },
    {
      key: 'effectiveTitle',
      label: 'Display title (FR-119)',
      render: (r) => (
        <div className="flex items-center gap-2">
          <Field
            id={`title-${r.roleId}`}
            label=""
            value={drafts[r.roleId] ?? r.effectiveTitle}
            onChange={(e) => setDrafts((prev) => ({ ...prev, [r.roleId]: e.target.value }))}
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={async () => {
              const val = (drafts[r.roleId] ?? r.effectiveTitle).trim();
              if (!val) return;
              await setDisplayTitle(r.roleId, val);
              setSavedMsg(`Updated display title for ${r.roleCode}.`);
              await refetch();
            }}
          >
            Save
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageTitle
        title="Display Titles"
        subtitle="Update UI labels without altering role permissions or historical audit logs (FR-119, FR-120)."
      />
      {savedMsg && <Banner tone="success">{savedMsg}</Banner>}
      <Card>
        <DataTable
          columns={columns}
          rows={data || []}
          rowKey={(r) => r.roleId}
          loading={isLoading}
          error={error?.message}
          onRetry={refetch}
        />
      </Card>
    </div>
  );
}

export function AdminWorkflowsPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-workflows'],
    queryFn: listWorkflows,
  });

  const columns = [
    { key: 'typeCode', label: 'Type code' },
    { key: 'name', label: 'Clearance form' },
    { key: 'formNoLabel', label: 'Official form no. (DC-06)' },
    { key: 'activeVersionNo', label: 'Active version', render: (r) => `v${r.activeVersionNo || 1}` },
    { key: 'stageCount', label: 'Stages' },
  ];

  return (
    <div className="space-y-5">
      <PageTitle
        title="Form Workflows"
        subtitle="Active versioned workflows for the four pilot clearance forms (SA-12, BR-015)."
      />
      <Banner tone="info">
        Every active workflow ends with the Registrar Office locked as the final stage (BR-015).
      </Banner>
      <Card>
        <DataTable
          columns={columns}
          rows={data || []}
          rowKey={(r) => r.formTypeId}
          loading={isLoading}
          error={error?.message}
          onRetry={refetch}
        />
      </Card>
    </div>
  );
}

export function AdminCrossCollegePage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-cross-college'],
    queryFn: listCrossCollegeScopes,
  });

  const columns = [
    { key: 'officeTitle', label: 'Cross-college office' },
    { key: 'formName', label: 'Form' },
    { key: 'appliesTo', label: 'Rule scope' },
    { key: 'campus', label: 'Campus', render: (r) => r.campus || 'All campuses' },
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
        title="Cross-College Offices"
        subtitle="Kennedy Library local (6 Kilo) and university-wide (Graduate & Lost ID) routing rules (DC-12, SA-15)."
      />
      <Card>
        <DataTable
          columns={columns}
          rows={data || []}
          rowKey={(r) => r.scopeId}
          loading={isLoading}
          error={error?.message}
          onRetry={refetch}
        />
      </Card>
    </div>
  );
}

export function AdminAuditPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-audit', page],
    queryFn: () => listGlobalAudit({ page, pageSize: 25 }),
  });

  const columns = [
    { key: 'occurredAt', label: 'Timestamp', render: (r) => formatDateTime(r.occurredAt) },
    { key: 'auditRef', label: 'Ref' },
    { key: 'collegeCode', label: 'Scope' },
    { key: 'actorName', label: 'Actor' },
    { key: 'action', label: 'Action' },
    { key: 'entityType', label: 'Entity' },
  ];

  return (
    <div className="space-y-5">
      <PageTitle
        title="Global Audit Log"
        subtitle="Append-only university-wide governance and clearance audit log (SA-22, BR-067)."
      />
      <Card>
        <DataTable
          columns={columns}
          rows={data?.items || []}
          rowKey={(r) => r.auditId}
          loading={isLoading}
          error={error?.message}
          onRetry={refetch}
        />
        {data && (
          <div className="mt-4">
            <Pagination
              page={data.page}
              pageSize={data.pageSize}
              total={data.total}
              onPageChange={setPage}
            />
          </div>
        )}
      </Card>
    </div>
  );
}
