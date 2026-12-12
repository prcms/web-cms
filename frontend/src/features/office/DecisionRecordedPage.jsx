import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getNextTask } from '../../api/endpoints/office.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import { Banner, Button, Card } from '../../design-system/components/index.js';

export function DecisionRecordedPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state || {};
  const [loadingNext, setLoadingNext] = useState(false);
  const [emptyMessage, setEmptyMessage] = useState(null);

  const isCompleted = Boolean(state.completed);
  const isReturned = state.decision === 'RETURNED';

  async function handleNextTask() {
    setLoadingNext(true);
    setEmptyMessage(null);
    try {
      const next = await getNextTask();
      if (next?.taskId) {
        navigate(`/office/tasks/${next.taskId}`);
      } else {
        setEmptyMessage('No more pending tasks in your queue right now.');
      }
    } finally {
      setLoadingNext(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <PageTitle
        title={
          isCompleted
            ? 'Clearance completed & PDF issued'
            : isReturned
              ? 'Request returned to student'
              : 'Approval recorded'
        }
        subtitle={state.referenceNo ? `Reference ${state.referenceNo}` : undefined}
      />

      <Banner tone={isReturned ? 'warning' : 'success'}>
        {isCompleted
          ? 'All clearance stages are complete. The official PDF completion record with QR verification code has been generated and sent to the student and College Administrator.'
          : isReturned
            ? 'The student has been notified with your return reason and the items to correct.'
            : 'Your approval has been recorded and the next stage on the route has been activated.'}
      </Banner>

      {emptyMessage && <Banner tone="info">{emptyMessage}</Banner>}

      <Card>
        <div className="flex flex-wrap gap-3">
          <Button variant="primary" loading={loadingNext} onClick={handleNextTask}>
            Open next pending task
          </Button>
          {isCompleted && state.requestId && (
            <Link
              to={`/office/records/${state.requestId}`}
              className="inline-flex min-h-[44px] items-center rounded-md border border-border px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              View completed record
            </Link>
          )}
          <Link
            to="/office/tasks"
            className="inline-flex min-h-[44px] items-center rounded-md border border-border px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            Back to queue
          </Link>
        </div>
      </Card>
    </div>
  );
}
