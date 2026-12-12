import { useState } from 'react';
import { submitPaymentEvidence } from '../../../api/endpoints/requests.js';
import {
  Banner,
  Button,
  Field,
  StatusPill,
} from '../../../design-system/components/index.js';
import { formatDateTime } from '../../shared/formatters.js';
import { statusTone } from '../../shared/statusMaps.js';

/**
 * Reusable multipart payment evidence form for Lost ID:
 * - WOREDA_POLICE (Payment 1, cash): receiptNo, receiptDate, station, amountEntered, file
 * - ID_REPLACEMENT (Payment 2, digital): transactionId, paymentDate, amountEntered, file + copy-to-clipboard account
 */
export function PaymentEvidenceForm({ requestId, payment, onSaved }) {
  const isPolice = payment.paymentCode === 'WOREDA_POLICE';
  const [receiptNo, setReceiptNo] = useState(payment.receiptNo || '');
  const [receiptDate, setReceiptDate] = useState(payment.receiptDate || '');
  const [station, setStation] = useState(payment.station || '');
  const [transactionId, setTransactionId] = useState(payment.transactionId || '');
  const [paymentDate, setPaymentDate] = useState(payment.paymentDate || '');
  const [amountEntered, setAmountEntered] = useState(
    payment.amountEntered !== null && payment.amountEntered !== undefined
      ? String(payment.amountEntered)
      : payment.expectedAmount !== null && payment.expectedAmount !== undefined
        ? String(payment.expectedAmount)
        : ''
  );
  const [file, setFile] = useState(null);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  async function handleCopyAccount() {
    if (!payment.expectedAccount) return;
    try {
      await navigator.clipboard?.writeText(payment.expectedAccount);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!file) {
      setError('Please select a receipt scan or photo (JPG, PNG, or PDF).');
      return;
    }
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const fields = isPolice
        ? { receiptNo, receiptDate, station, amountEntered }
        : { transactionId, paymentDate, amountEntered };
      await submitPaymentEvidence(requestId, payment.paymentCode, fields, file);
      setFile(null);
      setSuccess('Payment evidence uploaded.');
      onSaved?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-slate-900">{payment.label}</h3>
          <p className="text-xs text-slate-600">{payment.instructions}</p>
        </div>
        <StatusPill
          tone={statusTone(payment.verificationStatus)}
          label={payment.verificationStatus}
        />
      </div>

      {payment.lastReturnReason && (
        <Banner tone="danger" title="Returned for correction">
          {payment.lastReturnReason}
        </Banner>
      )}

      {!isPolice && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-slate-50 p-3 text-sm">
          <div>
            <p className="text-xs text-slate-500">Configured fee & bank account (DC-05)</p>
            <p className="font-semibold text-slate-900">
              {payment.expectedAmount} ETB · {payment.expectedAccount}
            </p>
          </div>
          <Button type="button" variant="secondary" size="sm" onClick={handleCopyAccount}>
            {copied ? 'Copied' : 'Copy account'}
          </Button>
        </div>
      )}

      {error && <Banner tone="danger">{error}</Banner>}
      {success && <Banner tone="success">{success}</Banner>}

      <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
        {isPolice ? (
          <>
            <Field
              id="pay-receipt-no"
              label="Police receipt number"
              required
              value={receiptNo}
              onChange={(e) => setReceiptNo(e.target.value)}
              placeholder="e.g. 05-114-2208"
            />
            <Field
              id="pay-receipt-date"
              label="Receipt date"
              type="date"
              required
              value={receiptDate}
              onChange={(e) => setReceiptDate(e.target.value)}
            />
            <Field
              id="pay-station"
              label="Woreda / Sub-city police station"
              required
              value={station}
              onChange={(e) => setStation(e.target.value)}
              placeholder="e.g. Woreda 05, Arada"
            />
          </>
        ) : (
          <>
            <Field
              id="pay-txn-id"
              label="Transaction ID (required)"
              required
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              placeholder="e.g. FT26341K2W8P"
            />
            <Field
              id="pay-date"
              label="Payment date"
              type="date"
              required
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
            />
          </>
        )}

        <Field
          id="pay-amount"
          label="Amount paid (ETB)"
          type="number"
          min="1"
          step="0.01"
          required
          value={amountEntered}
          onChange={(e) => setAmountEntered(e.target.value)}
        />

        <div className="sm:col-span-2">
          <label
            htmlFor={`pay-file-${payment.paymentCode}`}
            className="block text-sm font-medium text-slate-700"
          >
            Receipt scan or photo (JPG, PNG, or PDF) <span className="text-status-danger">*</span>
          </label>
          <input
            id={`pay-file-${payment.paymentCode}`}
            type="file"
            accept="image/jpeg,image/png,application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="mt-1 block w-full text-sm text-slate-700 file:mr-3 file:min-h-[44px] file:rounded-md file:border file:border-border file:bg-slate-50 file:px-3 file:text-sm file:font-medium"
          />
        </div>

        <div className="sm:col-span-2 flex justify-end">
          <Button type="submit" variant="primary" loading={saving}>
            Upload payment evidence
          </Button>
        </div>
      </form>

      {payment.files?.length > 0 && (
        <div className="border-t border-border pt-3">
          <p className="text-xs font-semibold text-slate-600">Evidence history (FR-071)</p>
          <ul className="mt-1 divide-y divide-border text-xs">
            {payment.files.map((f) => (
              <li key={f.fileId} className="flex items-center justify-between py-1.5">
                <span>
                  v{f.versionNo} · {f.originalName} {!f.isCurrent && '(superseded)'} ·{' '}
                  {formatDateTime(f.uploadedAt)}
                </span>
                <a
                  href={f.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-primary hover:underline"
                >
                  Open
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
