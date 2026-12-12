// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import '../../src/i18n/index.js';

vi.mock('../../src/api/endpoints/admin.js', () => ({
  listKnowledgeDocuments: vi.fn().mockResolvedValue([
    {
      documentId: 1,
      title: 'AAU Clearance Policy 2026',
      category: 'POLICY',
      latestVersionId: 10,
      latestVersionNo: 1,
      approvalStatus: 'APPROVED',
      approvalReference: 'AAU-REG-2026-014',
      indexingStatus: 'INDEXED',
      indexedAt: '2026-12-12T10:00:00.000Z',
    },
  ]),
  getAiUsageSummary: vi.fn().mockResolvedValue({
    totalCalls: 42,
    failedCalls: 1,
    totalTokens: 12000,
    indexedVersions: 1,
  }),
  createKnowledgeDocument: vi.fn(),
  approveKnowledgeVersion: vi.fn(),
  retryKnowledgeIndexing: vi.fn(),
  retireKnowledgeVersion: vi.fn(),
}));

import { AiKnowledgePage } from '../../src/features/system-admin/AiKnowledgePage.jsx';

describe('Phase 10 AiKnowledgePage (UC-52, FR-132 to FR-135)', () => {
  it('displays indexed official knowledge documents, public-only notice, and aggregate usage stats', async () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <AiKnowledgePage />
        </MemoryRouter>
      </QueryClientProvider>
    );

    expect((await screen.findAllByText('AAU Clearance Policy 2026')).length).toBeGreaterThan(0);
    expect(screen.getByText(/Public official documents only/i)).toBeTruthy();
    expect(screen.getByText('42')).toBeTruthy();
    expect(screen.getByText('12000')).toBeTruthy();
  });
});
