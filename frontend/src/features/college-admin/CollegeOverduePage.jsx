import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { listOverdueTasks, remindOffice } from '../../api/endpoints/college.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Banner,
  Button,
  Card,
  DataTable,
} from '../../design-system/components/index.js';
import { formatDateTime } from '../shared/formatters.js';

export function CollegeOverduePage() {
  const [remindingId, setRemindingId] = useState(null);
  const [message, setMessage] = useState(null);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['college-overdue'],
    queryFn: listOverdueTasks,
  });

  async function handleQuickRemind(taskId) {
    setRemindingId(taskId);
    setMessage(null);
    try {
      await remindOffice(taskId, 'Overdue task reminder from College Administrator.');
      setMessage('Reminder sent and logged.');
      await refetch();
    } finally {
      setRemindingId(null);
    }
  }

  const columns = [
    {
      key: 'referenceNo',
      label: 'Reference',
      render: (r) => (
        <Link to={`/college/requests/${r.requestId}`} className="font-medium text-primary hover:underline">
          {r.referenceNo}
        </Link>
      ),
    },
    { key: 'studentName', label: 'Student' },
    {
      key: 'officeTitle',
      label: 'Office',
      render: (r) => `${r.officeTitle}${r.isCrossCollege ? ' (Cross-college)' : ''}`,
    },
    { key: 'overdueAt', label: 'Overdue since', render: (r) => formatDateTime(r.overdueAt) },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            loading={remindingId === r.taskId}
            onClick={() => handleQuickRemind(r.taskId)}
          >
            Remind
          </Button>
          {r.canReassign && (
            <Link
              to={`/college/requests/${r.requestId}`}
              className="inline-flex min-h-[36px] items-center rounded-md border border-border px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Reassign
            </Link>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageTitle
        title="Overdue Tasks & Escalations"
        subtitle="Tasks exceeding configured overdue thresholds in your college."
      />
      {message && <Banner tone="success">{message}</Banner>}
      <Card>
        <DataTable
          columns={columns}
          rows={data || []}
          rowKey={(r) => r.taskId}
          loading={isLoading}
          error={error?.message}
          onRetry={refetch}
          emptyTitle="No overdue tasks"
          emptyDescription="All pending clearance tasks in your college are currently within SLA."
        />
      </Card>
    </div>
  );
}
