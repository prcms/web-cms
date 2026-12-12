import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { getMyPayments, getMyRequest } from '../../api/endpoints/requests.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Button,
  Card,
  FormStepper,
  Skeleton,
  ErrorState,
} from '../../design-system/components/index.js';
import { RouteCard } from './components/RouteCard.jsx';
import { DocumentUploader } from './components/DocumentUploader.jsx';
import { PaymentEvidenceForm } from './components/PaymentEvidenceForm.jsx';

const WIZARD_STEPS = ['Context', 'Part I', 'Part II', 'Review'];

export function RequestPart2Page() {
  const { requestId } = useParams();
  const navigate = useNavigate();

  const { data: req, isLoading, error, refetch } = useQuery({
    queryKey: ['my-request', requestId],
    queryFn: () => getMyRequest(requestId),
  });

  const { data: payments, refetch: refetchPayments } = useQuery({
    queryKey: ['my-payments', requestId],
    queryFn: () => getMyPayments(requestId),
    enabled: req?.typeCode === 'LOST_ID',
  });

  if (isLoading) return <Skeleton className="h-72" />;
  if (error) return <ErrorState message={error.message} onRetry={refetch} />;

  const policePayment = (payments || []).find((p) => p.paymentCode === 'WOREDA_POLICE');

  return (
    <div className="space-y-5">
      <FormStepper steps={WIZARD_STEPS} currentStep={3} />
      <PageTitle title={`${req.formName} · Part II`} subtitle="Offices & supporting documents" />

      <RouteCard route={req.route} title="Offices on your clearance route" />

      {policePayment && (
        <Card title="Woreda / Sub-city Police Receipt (Payment 1)">
          <PaymentEvidenceForm
            requestId={requestId}
            payment={policePayment}
            onSaved={refetchPayments}
          />
        </Card>
      )}

      <Card title="Supporting documents">
        <DocumentUploader
          requestId={requestId}
          documents={req.documents}
          onUpdated={refetch}
        />
      </Card>

      <div className="sticky bottom-0 flex items-center justify-between gap-2 border-t border-border bg-surface py-3">
        <Button
          variant="secondary"
          onClick={() => navigate(`/student/requests/${requestId}/edit/part-1`)}
        >
          Back: Part I
        </Button>
        <Button onClick={() => navigate(`/student/requests/${requestId}/edit/review`)}>
          Next: Review & Submit
        </Button>
      </div>
    </div>
  );
}
