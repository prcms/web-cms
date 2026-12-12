import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getCollegeSettings, updateCollegeSettings } from '../../api/endpoints/college.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Banner,
  Button,
  Card,
  ErrorState,
  Field,
  Skeleton,
  Textarea,
} from '../../design-system/components/index.js';

export function CollegeSettingsPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['college-settings'],
    queryFn: getCollegeSettings,
  });

  const [feeAmount, setFeeAmount] = useState('');
  const [account, setAccount] = useState('');
  const [instructions, setInstructions] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [errMsg, setErrMsg] = useState(null);

  useEffect(() => {
    if (!data) return;
    setFeeAmount(String(data.lostId.feeAmount ?? 200));
    setAccount(data.lostId.paymentAccount || '');
    setInstructions(data.lostId.instructionsEn || '');
  }, [data]);

  if (isLoading) return <Skeleton className="h-72" />;
  if (error) return <ErrorState message={error.message} onRetry={refetch} />;

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setErrMsg(null);
    try {
      await updateCollegeSettings({
        lostIdFeeAmount: Number(feeAmount),
        lostIdPaymentAccount: account.trim(),
        lostIdPaymentInstructions: instructions.trim(),
      });
      setMessage('College Lost ID payment settings saved and audited.');
      await refetch();
    } catch (err) {
      setErrMsg(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <PageTitle
        title="College Settings"
        subtitle="Configure college-specific Lost ID replacement fee and account details (DC-05)."
      />

      <Card title="College profile (read-only)">
        <dl className="grid gap-3 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs text-slate-500">Code</dt>
            <dd className="font-medium text-slate-900">{data.college.code}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">College name</dt>
            <dd className="font-medium text-slate-900">{data.college.name}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Campus</dt>
            <dd className="font-medium text-slate-900">{data.college.campus}</dd>
          </div>
        </dl>
      </Card>

      <Card title="Lost ID Payment 2 configuration">
        <form onSubmit={handleSave} className="space-y-4">
          {message && <Banner tone="success">{message}</Banner>}
          {errMsg && <Banner tone="danger">{errMsg}</Banner>}
          <Field
            id="col-fee"
            label="ID replacement fee amount (ETB)"
            type="number"
            min="1"
            required
            value={feeAmount}
            onChange={(e) => setFeeAmount(e.target.value)}
          />
          <Field
            id="col-account"
            label="Bank & account number"
            required
            value={account}
            onChange={(e) => setAccount(e.target.value)}
          />
          <Textarea
            id="col-instructions"
            label="Student payment instructions"
            required
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            rows={3}
          />
          <Button type="submit" variant="primary" loading={saving}>
            Save college settings
          </Button>
        </form>
      </Card>
    </div>
  );
}
