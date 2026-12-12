import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { listForms } from '../../api/endpoints/forms.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Card,
  StatusPill,
  Skeleton,
  ErrorState,
  EmptyState,
} from '../../design-system/components/index.js';

/**
 * Student form chooser (/student/request, M-07).
 * Shows form number label (DC-06), resolved office count, and suggested form marker.
 */
export function ChooseFormPage() {
  const { data: forms, isLoading, error, refetch } = useQuery({
    queryKey: ['forms'],
    queryFn: listForms,
  });

  return (
    <div className="space-y-4">
      <PageTitle
        title="Start a Clearance Request"
        subtitle="Select a clearance form below. The suggested form matches your academic record."
      />

      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-44" />
          <Skeleton className="h-44" />
        </div>
      )}

      {error && <ErrorState message={error.message} onRetry={refetch} />}

      {!isLoading && !error && (!forms || forms.length === 0) && (
        <EmptyState title="No active forms available" />
      )}

      {!isLoading && !error && forms?.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {forms.map((form) => (
            <Card
              key={form.typeCode}
              title={form.name}
              subtitle={form.formNoLabel}
              action={
                form.suggested ? <StatusPill tone="info" label="Suggested" /> : null
              }
            >
              {form.purpose && <p className="text-sm text-slate-700">{form.purpose}</p>}
              <dl className="mt-3 space-y-1 text-xs text-slate-600">
                <div>
                  <dt className="inline font-medium text-slate-700">Offices on route: </dt>
                  <dd className="inline">{form.officeCount}</dd>
                </div>
                {form.deadlineText && (
                  <div>
                    <dt className="inline font-medium text-slate-700">Deadline: </dt>
                    <dd className="inline">{form.deadlineText}</dd>
                  </div>
                )}
                {form.recordNote && (
                  <div>
                    <dt className="inline font-medium text-slate-700">Record: </dt>
                    <dd className="inline">{form.recordNote}</dd>
                  </div>
                )}
              </dl>

              <div className="mt-4">
                <Link
                  to={
                    form.openRequestId
                      ? `/student/requests/${form.openRequestId}`
                      : `/student/request/${form.typeCode}`
                  }
                  className="inline-flex min-h-[44px] items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover"
                >
                  {form.openRequestId ? 'Open existing request' : 'Start request'}
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
