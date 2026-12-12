/**
 * Validates draft/submitted field_data against `form_field_definition` rows (DC-01, BR-023).
 * Returns an array of `{ field, message }` errors (empty when valid).
 */
export function validateFieldData(fieldDefs, fieldData = {}) {
  const errors = [];

  for (const def of fieldDefs) {
    if (def.source === 'RECORD') continue;

    const key = def.field_key;
    const rawVal = fieldData[key];
    const hasValue =
      rawVal !== undefined &&
      rawVal !== null &&
      (typeof rawVal === 'boolean' ? rawVal === true : String(rawVal).trim().length > 0);

    let required = Boolean(def.is_required);
    if (!required && def.required_when) {
      const rule =
        typeof def.required_when === 'string' ? JSON.parse(def.required_when) : def.required_when;
      if (rule?.field && fieldData[rule.field] === rule.equals) {
        required = true;
      }
    }

    if (required && !hasValue) {
      errors.push({
        field: key,
        message: `${def.label_en} is required.`,
      });
      continue;
    }

    if (!hasValue) continue;

    if (def.input_type === 'DATE') {
      const str = String(rawVal);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(str) || Number.isNaN(Date.parse(str))) {
        errors.push({ field: key, message: `${def.label_en} must be a valid YYYY-MM-DD date.` });
      }
    }

    if (def.input_type === 'NUMBER' && Number.isNaN(Number(rawVal))) {
      errors.push({ field: key, message: `${def.label_en} must be a valid number.` });
    }

    if (def.max_length && String(rawVal).length > Number(def.max_length)) {
      errors.push({
        field: key,
        message: `${def.label_en} must be at most ${def.max_length} characters.`,
      });
    }

    if ((def.input_type === 'SELECT' || def.input_type === 'CHIPS') && def.options) {
      const opts = typeof def.options === 'string' ? JSON.parse(def.options) : def.options;
      const allowedValues = new Set(opts.map((o) => o.value));
      if (!allowedValues.has(rawVal)) {
        errors.push({ field: key, message: `${def.label_en} has an invalid option.` });
      }
    }
  }

  return errors;
}
