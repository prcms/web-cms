// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import '../../src/i18n/index.js';

vi.mock('../../src/api/endpoints/college.js', () => ({
  getCollegeRequest: vi.fn().mockResolvedValue({
    requestId: 90,
    referenceNo: '2026-GR-000090',
    formName: 'Graduate Clearance',
    formNoLabel: 'No printed form number',
    status: 'IN_REVIEW',
    studentName: 'Mekdes Alemu',
    studentNumber: 'GSR/0412/15',
    tasks: [
      {
        taskId: 101,
        sequenceNo: 3,
        officeId: 99,
        officeTitle: 'Kennedy Library',
        isCrossCollege: true,
        taskStatus: 'PENDING',
        canRemind: true,
        canReassign: false,
      },
    ],
    escalations: [],
  }),
  listCollegeStaff: vi.fn().mockResolvedValue([]),
  remindOffice: vi.fn(),
  reassignTask: vi.fn(),
}));

import { CollegeRequestDetailPage } from '../../src/features/college-admin/CollegeRequestDetailPage.jsx';

describe('Phase 09 CollegeRequestDetailPage (BR-007, DC-14, FR-047)', () => {
  it('renders zero Approve/Return buttons and allows Remind only on Kennedy cross-college tasks', async () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter initialEntries={['/college/requests/90']}>
          <Routes>
            <Route path="/college/requests/:requestId" element={<CollegeRequestDetailPage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    );

    expect(await screen.findByText('2026-GR-000090')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Approve/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Return/i })).toBeNull();
    expect(screen.getByRole('button', { name: /Send reminder/i })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Reassign/i })).toBeNull();
  });
});
