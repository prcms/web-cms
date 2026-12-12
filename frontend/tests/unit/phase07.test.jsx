// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import '../../src/i18n/index.js';

vi.mock('../../src/api/endpoints/requests.js', () => ({
  getGateView: vi.fn().mockResolvedValue({
    student: {
      fullName: 'Natnael Girma Dessie',
      studentNumber: 'UGR/0774/14',
      collegeCode: 'CNCS',
      yearLabel: 'Year IV',
      photoUrl: null,
    },
    referenceNo: '2026-LI-000044',
    status: 'IN_REVIEW',
    route: [
      { sequenceNo: 1, officeTitle: 'Student Services', state: 'APPROVED' },
      { sequenceNo: 4, officeTitle: 'Campus Police', state: 'APPROVED' },
      { sequenceNo: 5, officeTitle: 'Registrar Office', state: 'PENDING' },
    ],
    policeReceipt: {
      receiptNo: '05-114-2208',
      receiptDate: '2026-12-03',
      station: 'Woreda 05, Arada',
    },
    notice: 'Gate inspection changes no status. The guard checks this screen and the paper receipt.',
  }),
}));

import { GateDisplayPage } from '../../src/features/student/GateDisplayPage.jsx';

describe('Phase 07 GateDisplayPage (BR-005, DC-21)', () => {
  it('shows actual status, police receipt details, and the read-only Not an approval notice', async () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter initialEntries={['/student/requests/44/gate']}>
          <Routes>
            <Route path="/student/requests/:requestId/gate" element={<GateDisplayPage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    );

    expect(await screen.findByText('Natnael Girma Dessie')).toBeTruthy();
    expect(screen.getByText('2026-LI-000044')).toBeTruthy();
    expect(screen.getByText(/05-114-2208/)).toBeTruthy();
    expect(screen.getByText(/Not an approval/i)).toBeTruthy();
    expect(screen.getByText(/Gate inspection changes no status/i)).toBeTruthy();
  });
});
