export function Radio({ name, legend, options = [], value, onChange, error = null }) {
  return (
    <fieldset className="space-y-2">
      {legend && <legend className="text-sm font-medium text-slate-800">{legend}</legend>}
      <div className="space-y-1">
        {options.map((opt) => (
          <label
            key={opt.value}
            className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-slate-800"
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={value === opt.value}
              onChange={() => onChange(opt.value)}
              className="h-4 w-4 border-slate-300 text-primary focus:ring-primary"
            />
            <span>{opt.label}</span>
          </label>
        ))}
      </div>
      {error && (
        <p role="alert" className="text-xs font-medium text-status-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}
