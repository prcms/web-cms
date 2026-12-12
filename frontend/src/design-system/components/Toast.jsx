import { Icons } from '../icons.js';

const TONE_CLASS = {
  success: 'border-green-200 bg-status-success-bg text-status-success-text',
  danger: 'border-red-200 bg-status-danger-bg text-status-danger-text',
  info: 'border-blue-200 bg-status-info-bg text-status-info-text',
};

export function Toast({ message, tone = 'info', onClose }) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-4 right-4 z-50 flex max-w-sm items-center gap-3 rounded-lg border px-4 py-3 text-sm shadow-lg ${TONE_CLASS[tone] || TONE_CLASS.info}`}
    >
      <span className="flex-1">{message}</span>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Dismiss notification">
          <Icons.X aria-hidden="true" className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
