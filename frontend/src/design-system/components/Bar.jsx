export function Bar({ label, value = 0, max = 100, tone = 'primary' }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const fill =
    tone === 'success'
      ? 'bg-status-success'
      : tone === 'warning'
        ? 'bg-status-warning'
        : tone === 'danger'
          ? 'bg-status-danger'
          : 'bg-primary';

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs text-slate-700">
        <span>{label}</span>
        <span className="font-medium">{value}</span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label}
        className="h-2 w-full overflow-hidden rounded-full bg-slate-200"
      >
        <div className={`h-full rounded-full ${fill}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
