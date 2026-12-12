// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import '../../src/i18n/index.js';

vi.mock('../../src/api/endpoints/office.js', () => ({
  getTaskReview: vi.fn().mockResolvedValue({
    taskId: 42,
    requestId: 10,
    referenceNo: 'AAU-2027-000042',
    typeCode: 'UNDERGRAD',
    formName: 'Undergraduate Clearance',
    formNoLabel: 'CWR/14/07 (to confirm)',
    taskStatus: 'PENDING',
    displayState: 'PENDING',
    roundNo: 1,
    officeTitle: 'Registrar Office',
    officeTypeCode: 'REGISTRAR',
    isCrossCollege: false,
    visibleFields: { full_name: 'Abebe Bekele' },
    precedingRoute: [
      { sequenceNo: 1, officeTitle: 'Department Office', state: 'APPROVED' },
      { sequenceNo: 3, officeTitle: 'Library', state: 'PENDING' },
    ],
    checklist: [],
    documents: [],
    actions: {
      canApprove: false,
      canReturn: true,
      blockedReason:
        'Approval is disabled until all mandatory preceding offices approve (BR-028, BR-050).',
    },
  }),
  getReturnOptions: vi.fn().mockResolvedValue({ reasonCategories: [], correctItems: [] }),
  approveTask: vi.fn(),
  returnTask: vi.fn(),
}));

import { TaskReviewPage } from '../../src/features/office/TaskReviewPage.jsx';

describe('Phase 06 TaskReviewPage (sequential gating BR-028, BR-050)', () => {
  it('disables Registrar Approve button and shows blockedReason when preceding office is pending', async () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter initialEntries={['/office/tasks/42']}>
          <Routes>
            <Route path="/office/tasks/:taskId" element={<TaskReviewPage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    );

    const approveBtn = await screen.findByRole('button', {
      name: /Approve & Complete Clearance/i,
    });
    expect(approveBtn.disabled).toBe(true);
    expect(
      screen.getByText(/Approval is disabled until all mandatory preceding offices approve/i)
    ).toBeTruthy();
  });
});
