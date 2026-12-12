export function Checkbox({ id, label, checked, onChange, disabled = false, error = null }) {
  return (
    <div className="space-y-1">
      <label
        htmlFor={id}
        className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-slate-800"
      >
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
        />
        <span>{label}</span>
      </label>
      {error && (
        <p role="alert" className="text-xs font-medium text-status-danger">
          {error}
        </p>
      )}
    </div>
  );
}
