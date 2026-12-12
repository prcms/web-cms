import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { getMyPayments } from '../../api/endpoints/requests.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Banner,
  Card,
  ErrorState,
  Skeleton,
} from '../../design-system/components/index.js';
import { PaymentEvidenceForm } from './components/PaymentEvidenceForm.jsx';

export function PaymentEvidencePage() {
  const { requestId, paymentCode } = useParams();
  const { data: payments, isLoading, error, refetch } = useQuery({
    queryKey: ['my-payments', requestId],
    queryFn: () => getMyPayments(requestId),
  });

  if (isLoading) return <Skeleton className="h-72" />;
  if (error) return <ErrorState message={error.message} onRetry={refetch} />;

  const payment = (payments || []).find((p) => p.paymentCode === paymentCode);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <PageTitle
        title={
          paymentCode === 'ID_REPLACEMENT'
            ? 'ID Replacement Fee (Payment 2)'
            : 'Woreda Police Receipt (Payment 1)'
        }
        subtitle="Upload payment details and receipt scan for office verification."
        actions={
          <Link
            to={`/student/requests/${requestId}`}
            className="inline-flex min-h-[44px] items-center rounded-md border border-border px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Back to request
          </Link>
        }
      />

      {!payment ? (
        <Banner tone="warning">
          This payment is not yet open for submission. Payment 2 opens automatically after Campus
          Police approves your Lost ID request.
        </Banner>
      ) : (
        <Card>
          <PaymentEvidenceForm requestId={requestId} payment={payment} onSaved={refetch} />
        </Card>
      )}
    </div>
  );
}
