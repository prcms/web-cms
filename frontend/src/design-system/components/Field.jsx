export function Field({
  id,
  label,
  required = false,
  help = null,
  error = null,
  locked = false,
  className = '',
  children,
  ...inputProps
}) {
  const describedBy = [help ? `${id}-help` : null, error ? `${id}-error` : null]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={`space-y-1 ${className}`}>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-slate-800">
          {label}
          {required && <span className="ml-0.5 text-status-danger" aria-hidden="true">*</span>}
        </label>
      )}
      {children || (
        <input
          id={id}
          readOnly={locked}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy || undefined}
          className={`min-h-[44px] w-full rounded-md border px-3 py-2 text-sm ${
            locked
              ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-700'
              : error
                ? 'border-status-danger bg-white text-slate-900'
                : 'border-slate-300 bg-white text-slate-900'
          }`}
          {...inputProps}
        />
      )}
      {help && (
        <p id={`${id}-help`} className="text-xs text-slate-600">
          {help}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-status-danger">
          {error}
        </p>
      )}
    </div>
  );
}
