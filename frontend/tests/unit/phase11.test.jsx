// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../../src/api/endpoints/ai.js', () => ({
  createChatConversation: vi.fn().mockResolvedValue({ conversationId: 55 }),
  sendChatMessage: vi
    .fn()
    .mockResolvedValueOnce({
      userMessage: { messageId: 1, role: 'USER', content: 'What is the status of my clearance?' },
      assistantMessage: {
        messageId: 2,
        role: 'ASSISTANT',
        content: 'Open Status Tracking to view your personal clearance progress.',
        outcome: 'STATUS_REDIRECT',
        citations: [],
      },
      redirectPath: '/student/requests',
      disclaimer: 'Informational only.',
    })
    .mockResolvedValueOnce({
      userMessage: { messageId: 3, role: 'USER', content: 'What is the return window?' },
      assistantMessage: {
        messageId: 4,
        role: 'ASSISTANT',
        content: 'Completed forms must be returned within 14 days.',
        outcome: 'ANSWERED',
        citations: [{ title: 'AAU Clearance Policy 2026' }],
      },
      redirectPath: null,
      disclaimer: 'Informational only.',
    }),
}));

import { AiAssistantPanel } from '../../src/features/ai-assistant/AiAssistantPanel.jsx';

describe('Phase 11 AiAssistantPanel (UI-10, T-AI-03, T-AI-04)', () => {
  it('shows informational disclaimer, redirects status questions to /student/requests, and renders citations', async () => {
    render(
      <MemoryRouter>
        <AiAssistantPanel defaultOpen />
      </MemoryRouter>
    );

    expect(screen.getByText(/Informational only/i)).toBeTruthy();

    const input = screen.getByLabelText(/Ask a clearance question/i);
    fireEvent.change(input, { target: { value: 'What is the status of my clearance?' } });
    fireEvent.click(screen.getByRole('button', { name: /^Ask$/i }));

    expect(await screen.findByRole('link', { name: /Open Status Tracking/i })).toBeTruthy();

    fireEvent.change(input, { target: { value: 'What is the return window?' } });
    fireEvent.click(screen.getByRole('button', { name: /^Ask$/i }));

    expect(await screen.findByText(/14 days/)).toBeTruthy();
    expect(screen.getByText(/AAU Clearance Policy 2026/)).toBeTruthy();
  });
});
