import { Field, Select, Textarea, Checkbox } from '../../../design-system/components/index.js';

export function isFieldRequired(field, allValues) {
  if (field.isRequired) return true;
  if (field.requiredWhen?.field) {
    return allValues?.[field.requiredWhen.field] === field.requiredWhen.equals;
  }
  return false;
}

export function FieldRenderer({
  field,
  value,
  allValues,
  onChange,
  error = null,
  forceLocked = false,
}) {
  const locked = forceLocked || field.source === 'RECORD';
  const required = isFieldRequired(field, allValues);
  const id = `field-${field.fieldKey}`;

  if (locked) {
    const displayVal =
      typeof value === 'boolean' ? (value ? 'Yes' : 'No') : value ?? '—';
    return (
      <Field
        id={id}
        label={field.label}
        value={String(displayVal)}
        locked
        help={field.help}
      />
    );
  }

  if (field.inputType === 'SELECT') {
    return (
      <Select
        id={id}
        label={field.label}
        required={required}
        options={field.options || []}
        placeholder="Select an option"
        value={value ?? ''}
        onChange={(e) => onChange(field.fieldKey, e.target.value)}
        help={field.help}
        error={error}
      />
    );
  }

  if (field.inputType === 'TEXTAREA') {
    return (
      <Textarea
        id={id}
        label={field.label}
        required={required}
        maxLength={field.maxLength || undefined}
        value={value ?? ''}
        onChange={(e) => onChange(field.fieldKey, e.target.value)}
        help={field.help}
        error={error}
      />
    );
  }

  if (field.inputType === 'CHECKBOX') {
    return (
      <Checkbox
        id={id}
        label={field.label}
        checked={Boolean(value)}
        onChange={(e) => onChange(field.fieldKey, e.target.checked)}
        error={error}
      />
    );
  }

  return (
    <Field
      id={id}
      label={field.label}
      required={required}
      type={field.inputType === 'DATE' ? 'date' : field.inputType === 'NUMBER' ? 'number' : 'text'}
      maxLength={field.maxLength || undefined}
      value={value ?? ''}
      onChange={(e) => onChange(field.fieldKey, e.target.value)}
      help={field.help}
      error={error}
    />
  );
}
