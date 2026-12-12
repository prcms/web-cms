/**
 * Evaluates a workflow_stage condition against the student record (FR-053, BR-016).
 */
export function evaluateStageCondition(stage, student) {
  if (!stage || stage.condition_type === 'ALWAYS') {
    return { applies: true, skipReason: null, conditionLabel: null };
  }

  if (stage.condition_type === 'STUDENT_FLAG') {
    const field = stage.condition_field;
    const expected = String(stage.condition_value).toLowerCase() === 'true';

    let actual = false;
    if (field === 'is_foreign') {
      actual =
        Boolean(student.isForeign) ||
        student.sponsorshipStatus === 'FOREIGN';
    } else if (field in student) {
      actual = Boolean(student[field]);
    }

    const applies = actual === expected;
    const conditionLabel = field === 'is_foreign' && expected ? 'Foreign students only' : `${field} = ${stage.condition_value}`;
    return {
      applies,
      conditionLabel,
      skipReason: applies ? null : `Not applicable: ${conditionLabel.toLowerCase()}`,
    };
  }

  return { applies: true, skipReason: null, conditionLabel: null };
}
