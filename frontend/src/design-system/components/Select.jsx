import { Field } from './Field.jsx';

export function Select({ id, label, options = [], placeholder, error, help, required, ...props }) {
  return (
    <Field id={id} label={label} required={required} help={help} error={error}>
      <select
        id={id}
        aria-invalid={error ? 'true' : undefined}
        className={`min-h-[44px] w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900 ${
          error ? 'border-status-danger' : 'border-slate-300'
        }`}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </Field>
  );
}
