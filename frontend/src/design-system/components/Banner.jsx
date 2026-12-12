import { Icons } from '../icons.js';

const TONE_STYLES = {
  info: 'border-blue-200 bg-status-info-bg text-status-info-text',
  success: 'border-green-200 bg-status-success-bg text-status-success-text',
  warning: 'border-amber-200 bg-status-warning-bg text-status-warning-text',
  danger: 'border-red-200 bg-status-danger-bg text-status-danger-text',
};

const TONE_ICON = {
  info: Icons.Info,
  success: Icons.CheckCircle2,
  warning: Icons.AlertTriangle,
  danger: Icons.AlertCircle,
};

export function Banner({ tone = 'info', title, children, className = '' }) {
  const Icon = TONE_ICON[tone] || Icons.Info;
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${TONE_STYLES[tone] || TONE_STYLES.info} ${className}`}
    >
      <Icon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={title ? 'mt-0.5' : ''}>{children}</div>}
      </div>
    </div>
  );
}
