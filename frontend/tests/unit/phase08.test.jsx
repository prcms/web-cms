// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import '../../src/i18n/index.js';
import { RouteCard } from '../../src/features/student/components/RouteCard.jsx';

describe('Phase 08 RouteCard (8-office Graduate expandable route M-15)', () => {
  const gradRoute = Array.from({ length: 8 }, (_, i) => ({
    sequenceNo: i + 1,
    officeTitle: `Graduate Office ${i + 1}`,
    roleTitle: `Officer ${i + 1}`,
    state: i < 2 ? 'APPROVED' : i === 2 ? 'PENDING' : 'NOT_STARTED',
    isCrossCollege: i === 2,
  }));

  it('collapses long 8-stage routes by default and expands to show all 8 offices on click', () => {
    render(<RouteCard route={gradRoute} />);

    expect(screen.getByText(/Approval route \(8 stages\)/i)).toBeTruthy();
    expect(screen.queryByText(/Graduate Office 6/)).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /Show all 8 offices/i }));
    expect(screen.getByText(/Graduate Office 6/)).toBeTruthy();
  });
});
