import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getFormDefinition } from '../../api/endpoints/forms.js';
import { createRequest } from '../../api/endpoints/requests.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Banner,
  Button,
  Card,
  FormStepper,
  Skeleton,
  ErrorState,
} from '../../design-system/components/index.js';
import { RouteCard } from './components/RouteCard.jsx';

const WIZARD_STEPS = ['Context', 'Part I', 'Part II', 'Review'];

export function RequestStep1Page() {
  const { typeCode } = useParams();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['form-def', typeCode],
    queryFn: () => getFormDefinition(typeCode),
  });

  if (isLoading) return <Skeleton className="h-64" />;
  if (error) return <ErrorState message={error.message} onRetry={refetch} />;

  async function handleNext() {
    setSubmitError(null);
    if (data.form.openRequestId) {
      navigate(`/student/requests/${data.form.openRequestId}/edit/part-1`);
      return;
    }
    setBusy(true);
    try {
      const created = await createRequest(typeCode);
      navigate(`/student/requests/${created.requestId}/edit/part-1`);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <FormStepper steps={WIZARD_STEPS} currentStep={1} />
      <PageTitle title={data.form.name} subtitle={data.form.formNoLabel} />

      {!data.form.suggested && typeCode !== 'LOST_ID' && (
        <Banner tone="warning" title="Form differs from your academic record">
          Check that this clearance form matches your college and study modality (BR-052).
        </Banner>
      )}
      {submitError && <Banner tone="danger">{submitError}</Banner>}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card title="Academic context (from your university record)">
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-slate-500">Full name</dt>
                <dd>{data.student.fullName}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">I.D. No.</dt>
                <dd>{data.student.studentNumber}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">College</dt>
                <dd>{data.student.college.name}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Program</dt>
                <dd>{data.student.program}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Level · Modality</dt>
                <dd>
                  {data.student.level} · {data.student.modality}
                </dd>
              </div>
            </dl>
          </Card>

          <RouteCard route={data.route} title="Your resolved office route" />
        </div>

        <Card title="About this form">
          <p className="text-sm text-slate-700">{data.form.purpose}</p>
          {data.form.deadlineText && (
            <p className="mt-3 text-xs font-medium text-amber-800">{data.form.deadlineText}</p>
          )}
          {data.form.recordNote && (
            <p className="mt-2 text-xs text-slate-600">{data.form.recordNote}</p>
          )}
        </Card>
      </div>

      <div className="sticky bottom-0 flex items-center justify-between gap-3 border-t border-border bg-surface py-3">
        <Link
          to="/student/request"
          className="inline-flex min-h-[44px] items-center rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Switch form
        </Link>
        <Button loading={busy} onClick={handleNext}>
          {data.form.openRequestId ? 'Continue existing draft' : 'Next: Part I'}
        </Button>
      </div>
    </div>
  );
}
