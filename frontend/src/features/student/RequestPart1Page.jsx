import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { getMyRequest, saveDraft } from '../../api/endpoints/requests.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Banner,
  Button,
  Card,
  FormStepper,
  Skeleton,
  ErrorState,
} from '../../design-system/components/index.js';
import { DynamicForm } from './components/DynamicForm.jsx';

const WIZARD_STEPS = ['Context', 'Part I', 'Part II', 'Review'];

export function RequestPart1Page() {
  const { requestId } = useParams();
  const navigate = useNavigate();
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState(null);
  const [saving, setSaving] = useState(false);

  const { data: req, isLoading, error, refetch } = useQuery({
    queryKey: ['my-request', requestId],
    queryFn: () => getMyRequest(requestId),
  });

  useEffect(() => {
    if (req?.fieldData) setValues(req.fieldData);
  }, [req]);

  if (isLoading) return <Skeleton className="h-72" />;
  if (error) return <ErrorState message={error.message} onRetry={refetch} />;

  const part1Fields = (req.fields || []).filter((f) => f.section === 'PART_I');

  function handleChange(key, val) {
    setValues((prev) => ({ ...prev, [key]: val }));
    setErrors((prev) => ({ ...prev, [key]: null }));
  }

  function handleClearInputs() {
    const next = { ...values };
    for (const f of part1Fields) {
      if (f.source === 'INPUT') next[f.fieldKey] = '';
    }
    setValues(next);
  }

  async function persist(goNext) {
    setSaving(true);
    setBanner(null);
    try {
      await saveDraft(requestId, values);
      if (goNext) {
        navigate(`/student/requests/${requestId}/edit/part-2`);
      } else {
        setBanner({ tone: 'success', text: 'Draft saved.' });
      }
    } catch (err) {
      const map = {};
      for (const d of err.details || []) map[d.field] = d.message;
      setErrors(map);
      setBanner({ tone: 'danger', text: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <FormStepper steps={WIZARD_STEPS} currentStep={2} />
      <PageTitle title={`${req.formName} · Part I`} subtitle={req.formNoLabel} />
      {banner && <Banner tone={banner.tone}>{banner.text}</Banner>}

      <Card title="Part I · Student Information">
        <DynamicForm
          fields={part1Fields}
          values={values}
          errors={errors}
          onChange={handleChange}
        />
      </Card>

      <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface py-3">
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => navigate(`/student/request/${req.typeCode}`)}>
            Back
          </Button>
          <Button variant="ghost" onClick={handleClearInputs}>
            Clear inputs
          </Button>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" loading={saving} onClick={() => persist(false)}>
            Save draft
          </Button>
          <Button loading={saving} onClick={() => persist(true)}>
            Next: Part II
          </Button>
        </div>
      </div>
    </div>
  );
}
