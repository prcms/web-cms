const TONE_TOP_BORDER = {
  info: 'border-t-primary',
  success: 'border-t-status-success',
  warning: 'border-t-status-warning',
  danger: 'border-t-status-danger',
  neutral: 'border-t-slate-400',
};

export function KpiTile({ label, value, hint = null, tone = 'info' }) {
  return (
    <div
      className={`rounded-lg border border-border border-t-4 bg-surface p-4 shadow-sm ${TONE_TOP_BORDER[tone] || TONE_TOP_BORDER.info}`}
    >
      <p className="text-xs font-medium text-slate-600">{label}</p>
      <p className="mt-1 text-3xl font-bold tracking-tight text-navy">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
