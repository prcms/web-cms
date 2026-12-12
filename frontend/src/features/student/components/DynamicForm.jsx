import { FieldRenderer } from './FieldRenderer.jsx';

export function DynamicForm({
  fields = [],
  values = {},
  errors = {},
  onChange,
  unlockedKeys = null,
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((field) => {
        const forceLocked =
          unlockedKeys !== null &&
          field.source !== 'RECORD' &&
          !unlockedKeys.has(field.fieldKey);
        const spanFull = field.inputType === 'TEXTAREA' || field.inputType === 'CHECKBOX';
        return (
          <div key={field.fieldKey} className={spanFull ? 'sm:col-span-2' : ''}>
            <FieldRenderer
              field={field}
              value={values[field.fieldKey]}
              allValues={values}
              onChange={onChange}
              error={errors[field.fieldKey] || null}
              forceLocked={forceLocked}
            />
          </div>
        );
      })}
    </div>
  );
}
