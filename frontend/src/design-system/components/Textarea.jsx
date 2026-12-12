import { Field } from './Field.jsx';

export function Textarea({ id, label, error, help, required, rows = 4, ...props }) {
  return (
    <Field id={id} label={label} required={required} help={help} error={error}>
      <textarea
        id={id}
        rows={rows}
        aria-invalid={error ? 'true' : undefined}
        className={`w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900 ${
          error ? 'border-status-danger' : 'border-slate-300'
        }`}
        {...props}
      />
    </Field>
  );
}
