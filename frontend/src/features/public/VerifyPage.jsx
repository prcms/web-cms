import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { verifyRecord } from '../../api/endpoints/public.js';
import { Stripe } from '../../app-shell/Stripe.jsx';
import {
  Banner,
  Button,
  Card,
  Field,
  Skeleton,
  StatusPill,
} from '../../design-system/components/index.js';
import { formatDateTime } from '../shared/formatters.js';

export function VerifyPage() {
  const { qrToken } = useParams();
  const navigate = useNavigate();
  const [tokenInput, setTokenInput] = useState(qrToken || '');

  const { data, isLoading, error } = useQuery({
    queryKey: ['public-verify', qrToken],
    queryFn: () => verifyRecord(qrToken),
    enabled: Boolean(qrToken),
    retry: false,
  });

  function handleSubmit(e) {
    e.preventDefault();
    const cleaned = tokenInput.trim();
    if (cleaned) navigate(`/verify/${encodeURIComponent(cleaned)}`);
  }

  const isNotFound = error?.status === 404;

  return (
    <div className="min-h-screen bg-bg">
      <Stripe />
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <img
              src="/aau-logo.jpg"
              alt="Addis Ababa University seal"
              className="h-10 w-10 rounded-full object-cover ring-1 ring-slate-200"
            />
            <div>
              <p className="text-sm font-semibold text-navy">Addis Ababa University</p>
              <p className="text-xs text-slate-600">Public Clearance Verification</p>
            </div>
          </div>
          <Link to="/signin" className="text-sm font-medium text-primary hover:underline">
            Sign in
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-5 px-4 py-8">
        <div>
          <h1 className="text-2xl font-semibold text-navy">Verify a Clearance Record</h1>
          <p className="mt-1 text-sm text-slate-600">
            Scan the QR code printed on an AAU Student Clearance Completion Record or enter its
            verification token below. No login is required.
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <Field
                id="qr-token-input"
                label="Verification token"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="Paste verification token from QR link"
              />
            </div>
            <Button type="submit" variant="primary">
              Verify
            </Button>
          </form>
        </Card>

        {qrToken && isLoading && <Skeleton className="h-56" />}

        {qrToken && isNotFound && (
          <Banner tone="danger" title="Record not found">
            No valid AAU Student Clearance Completion Record matches this verification token.
          </Banner>
        )}

        {qrToken && error && !isNotFound && (
          <Banner tone="danger" title="Verification error">
            {error.message}
          </Banner>
        )}

        {data?.valid && (
          <div className="space-y-4">
            {data.integrity === 'HASH_OK' ? (
              <Banner tone="success" title="Valid AAU Clearance Completion Record">
                The stored completion document matches its SHA-256 cryptographic fingerprint
                (HASH_OK).
              </Banner>
            ) : (
              <Banner tone="danger" title="Document integrity warning (HASH_MISMATCH)">
                The record exists, but the PDF file on disk did not match its recorded SHA-256
                fingerprint. Contact the AAU Registrar Office before accepting this document.
              </Banner>
            )}

            <Card
              title={data.referenceNo}
              description={`${data.formName} · ${data.formNoLabel}`}
              actions={
                <StatusPill
                  tone={data.integrity === 'HASH_OK' ? 'success' : 'danger'}
                  label={data.integrity === 'HASH_OK' ? 'Verified' : 'Integrity mismatch'}
                />
              }
            >
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-slate-500">Student name</dt>
                  <dd className="font-medium text-slate-900">{data.studentName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Completed at</dt>
                  <dd className="font-medium text-slate-900">{formatDateTime(data.completedAt)}</dd>
                </div>
              </dl>

              <div className="mt-5 border-t border-border pt-4">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Recorded approvals
                </h2>
                <ol className="mt-2 divide-y divide-border text-sm">
                  {(data.approvals || []).map((a) => (
                    <li
                      key={`${a.sequenceNo}-${a.officeTitle}`}
                      className="flex flex-wrap justify-between gap-2 py-2"
                    >
                      <span className="font-medium text-slate-900">
                        {a.sequenceNo}. {a.officeTitle}
                      </span>
                      <span className="text-xs text-slate-600">
                        {a.approverName} · {formatDateTime(a.decidedAt)}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
