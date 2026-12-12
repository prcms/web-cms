// Text-only status pill (never colour alone: NFR-002.2, 00_OVERVIEW.md Rule 9)
const TONE_CLASSES = {
  success: 'bg-status-success-bg text-status-success-text border-green-200',
  warning: 'bg-status-warning-bg text-status-warning-text border-amber-200',
  danger: 'bg-status-danger-bg text-status-danger-text border-red-200',
  neutral: 'bg-status-neutral-bg text-status-neutral-text border-slate-200',
  info: 'bg-status-info-bg text-status-info-text border-blue-200',
  central: 'bg-status-info-bg text-status-info-text border-blue-200',
};

export function StatusPill({ tone = 'neutral', label, className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium leading-4 ${TONE_CLASSES[tone] || TONE_CLASSES.neutral} ${className}`}
    >
      {label}
    </span>
  );
}
