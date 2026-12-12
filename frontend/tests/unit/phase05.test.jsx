// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DynamicForm } from '../../src/features/student/components/DynamicForm.jsx';

describe('Phase 05 DynamicForm (DC-01, DC-03, DC-31)', () => {
  const fields = [
    { fieldKey: 'full_name', label: 'Full name', source: 'RECORD', inputType: 'TEXT', isRequired: true },
    { fieldKey: 'last_class_date', label: 'Last date class attended', source: 'INPUT', inputType: 'DATE', isRequired: true },
    { fieldKey: 'withdrawal_note', label: 'Explain briefly', source: 'INPUT', inputType: 'TEXTAREA', isRequired: false },
  ];

  it('renders RECORD fields readOnly and unlocks only flagged fields on /correct (DC-31)', () => {
    render(
      <DynamicForm
        fields={fields}
        values={{ full_name: 'Abebe Bekele', last_class_date: '2026-12-01', withdrawal_note: 'Note' }}
        unlockedKeys={new Set(['last_class_date'])}
        onChange={vi.fn()}
      />
    );

    expect(screen.getByLabelText('Full name').readOnly).toBe(true);
    expect(screen.getByLabelText(/Last date class attended/i).readOnly).toBe(false);
    expect(screen.getByLabelText('Explain briefly').readOnly).toBe(true);
  });
});
