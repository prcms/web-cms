import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  createChatConversation,
  sendChatMessage,
} from '../../api/endpoints/ai.js';
import { Icons } from '../../design-system/icons.js';
import { Banner, Button } from '../../design-system/components/index.js';

/**
 * Student AI Clearance Assistant Panel (UI-10, UC-50, UC-51, FR-126 to FR-131, Report Figure 6).
 * - English only in pilot, informational only, never reads personal clearance records.
 * - Docked floating launcher + slide-over panel with keyboard Escape handling (NFR-012.6).
 */
export function AiAssistantPanel({ defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [unavailableError, setUnavailableError] = useState(null);

  useEffect(() => {
    if (!open) return undefined;
    function onKeyDown(e) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  async function handleSend(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;

    setSending(true);
    setUnavailableError(null);
    try {
      let convId = conversationId;
      if (!convId) {
        const created = await createChatConversation(text.slice(0, 80));
        convId = created.conversationId;
        setConversationId(convId);
      }

      const res = await sendChatMessage(convId, text);
      setInput('');
      setMessages((prev) => [
        ...prev,
        res.userMessage,
        { ...res.assistantMessage, redirectPath: res.redirectPath },
      ]);
    } catch (err) {
      setUnavailableError(
        err.message ||
          'The AI Clearance Assistant is temporarily unavailable. Visit the Help page or contact your college office.'
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open AAU Clearance Assistant"
          className="fixed bottom-20 right-4 z-40 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-navy px-4 py-2.5 text-sm font-medium text-white shadow-lg hover:bg-primary md:bottom-6"
        >
          <Icons.Sparkles aria-hidden="true" className="h-4 w-4" />
          <span>Clearance Assistant</span>
        </button>
      )}

      {open && (
        <aside
          role="dialog"
          aria-label="AAU Clearance Assistant"
          className="fixed bottom-0 right-0 z-50 flex h-[85vh] w-full max-w-md flex-col border-l border-t border-border bg-surface shadow-2xl sm:bottom-4 sm:right-4 sm:h-[600px] sm:rounded-lg sm:border"
        >
          <header className="flex items-center justify-between border-b border-border bg-navy px-4 py-3 text-white sm:rounded-t-lg">
            <div className="flex items-center gap-2">
              <Icons.Sparkles aria-hidden="true" className="h-4 w-4" />
              <h2 className="text-sm font-semibold">AAU Clearance Assistant (English)</h2>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Clearance Assistant"
              className="flex h-9 w-9 items-center justify-center rounded-md hover:bg-white/10"
            >
              <Icons.X aria-hidden="true" className="h-4 w-4" />
            </button>
          </header>

          <div className="border-b border-border bg-slate-50 px-3 py-2 text-xs text-slate-700">
            <strong>Informational only:</strong> Answers come from approved AAU documents. This
            assistant cannot approve, return, or check personal clearance records.
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.length === 0 && (
              <p className="text-xs text-slate-600">
                Ask a general question about AAU clearance forms, offices, deadlines, or Lost ID
                procedures.
              </p>
            )}

            {messages.map((m) => (
              <div
                key={m.messageId}
                className={`rounded-lg p-3 ${
                  m.role === 'USER'
                    ? 'ml-8 bg-primary text-white'
                    : 'mr-4 border border-border bg-slate-50 text-slate-900'
                }`}
              >
                <p className="whitespace-pre-wrap">{m.content}</p>
                {m.citations?.length > 0 && (
                  <div className="mt-2 border-t border-border/60 pt-1.5 text-xs text-slate-600">
                    <span className="font-semibold">Sources: </span>
                    {m.citations.map((c, idx) => (
                      <span key={`${c.title}-${idx}`}>
                        {idx > 0 ? ', ' : ''}
                        {c.title}
                      </span>
                    ))}
                  </div>
                )}
                {m.redirectPath && (
                  <div className="mt-2">
                    <Link
                      to={m.redirectPath}
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-hover"
                    >
                      Open Status Tracking
                    </Link>
                  </div>
                )}
              </div>
            ))}

            {unavailableError && (
              <Banner tone="warning" title="Assistant unavailable">
                <p>{unavailableError}</p>
                <Link
                  to="/help"
                  onClick={() => setOpen(false)}
                  className="mt-1 inline-block font-medium text-primary underline"
                >
                  Open Help & Contact Offices
                </Link>
              </Banner>
            )}
          </div>

          <form onSubmit={handleSend} className="flex gap-2 border-t border-border p-3">
            <label htmlFor="ai-question-input" className="sr-only">
              Ask a clearance question
            </label>
            <input
              id="ai-question-input"
              type="text"
              maxLength={1000}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about clearance rules or documents…"
              className="min-h-[44px] flex-1 rounded-md border border-slate-300 px-3 text-sm"
            />
            <Button type="submit" variant="primary" loading={sending} disabled={!input.trim()}>
              Ask
            </Button>
          </form>
        </aside>
      )}
    </>
  );
}
