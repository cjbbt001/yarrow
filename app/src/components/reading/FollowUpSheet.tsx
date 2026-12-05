import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getAIProvider,
  sanitizePlainAiText,
  type AIContext,
  type AIMessage,
  type ReadingSchool,
} from '../../ai';
import { track } from '../../analytics';
import { getFollowUpScript } from '../../engine';
import { localizeFollowUp, useT } from '../../i18n';
import { useEffectiveReducedMotion } from '../../store/useAppStore';
import { Button, Card, Gate, Sheet } from '../ui';

export interface FollowUpSheetProps {
  open: boolean;
  onClose: () => void;
  hexagramId: number;
  hexagramName: string;
  relatingId?: number;
  changingLines?: number[];
  question?: string;
  school?: ReadingSchool;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const MAX_TURNS = 10;

export function FollowUpSheet({
  open,
  onClose,
  hexagramId,
  hexagramName,
  relatingId,
  changingLines = [],
  question = '',
  school,
}: FollowUpSheetProps) {
  const { t, locale } = useT();
  const reducedMotion = useEffectiveReducedMotion();
  const script = localizeFollowUp(getFollowUpScript(hexagramId), locale);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [errorState, setErrorState] = useState<{
    message: string;
    retryHistory: AIMessage[];
  } | null>(null);
  const [customInput, setCustomInput] = useState('');
  const abortRef = useRef<AbortController | null>(null);
  const seqRef = useRef(0);

  const cancelActiveStream = () => {
    abortRef.current?.abort();
    abortRef.current = null;
  };

  useEffect(() => {
    cancelActiveStream();
    setMessages([]);
    setStreamingId(null);
    setErrorState(null);
    setCustomInput('');
  }, [hexagramId, locale]);

  useEffect(() => {
    if (!open) {
      cancelActiveStream();
      setStreamingId(null);
    }
  }, [open]);

  useEffect(() => cancelActiveStream, []);

  const userTurns = messages.filter((m) => m.role === 'user').length;
  const isStreaming = streamingId !== null;
  const atLimit = userTurns >= MAX_TURNS;

  const streamAssistantTurn = async (historyForApi: AIMessage[]) => {
    cancelActiveStream();
    const controller = new AbortController();
    abortRef.current = controller;

    seqRef.current += 1;
    const assistantId = `a-${Date.now()}-${seqRef.current}`;
    setErrorState(null);
    setStreamingId(assistantId);
    setMessages((prev) => [...prev, { id: assistantId, role: 'assistant', text: '' }]);

    const ctx: AIContext = {
      hexagramId,
      relatingId,
      changingLines,
      question,
      locale,
      school,
      mode: 'followUp',
    };

    try {
      const provider = getAIProvider();
      for await (const delta of provider.followUp(ctx, historyForApi, controller.signal)) {
        if (controller.signal.aborted) break;
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, text: m.text + delta } : m)),
        );
      }
    } catch (err) {
      const isAbort =
        controller.signal.aborted ||
        (err instanceof Error && err.name === 'AbortError');

      if (isAbort) {
        setMessages((prev) =>
          prev.filter((m) => !(m.id === assistantId && m.text.length === 0)),
        );
      } else {
        setMessages((prev) =>
          prev.filter((m) => !(m.id === assistantId && m.text.length === 0)),
        );
        setErrorState({
          message: t.reading.followUpError,
          retryHistory: historyForApi,
        });
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setStreamingId((curr) => (curr === assistantId ? null : curr));
    }
  };

  const askPrompt = (prompt: string) => {
    const trimmed = prompt.trim();
    if (!trimmed || isStreaming || atLimit) return;

    seqRef.current += 1;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}-${seqRef.current}`,
      role: 'user',
      text: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    track('followup_send', { hexagramId, turn: userTurns + 1 });

    const historyForApi: AIMessage[] = nextMessages.map((m) => ({
      role: m.role,
      content: m.text,
    }));
    void streamAssistantTurn(historyForApi);
  };

  const handleRetry = () => {
    if (!errorState || isStreaming) return;
    void streamAssistantTurn(errorState.retryHistory);
  };

  const handleSubmitCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customInput.trim();
    if (!trimmed || isStreaming || atLimit) return;
    setCustomInput('');
    askPrompt(trimmed);
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={`${t.reading.followUpTitlePrefix} · ${hexagramName}`}
    >
      <Gate feature="followUp">
        <div className="space-y-4">
          <div className="flex items-center justify-between text-[11px] text-ink-3">
            <span>
              {userTurns} / {MAX_TURNS}
            </span>
            {isStreaming && (
              <button
                type="button"
                onClick={cancelActiveStream}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-pill border border-cinnabar/50 px-3 text-[11px] font-medium text-cinnabar transition-colors hover:bg-cinnabar/5"
              >
                {t.reading.followUpStop}
              </button>
            )}
          </div>

          <div className="max-h-[40dvh] space-y-3 overflow-y-auto pr-1">
            {messages.length === 0 ? (
              <p className="type-body text-ink-2">{t.reading.followUpIntro}</p>
            ) : (
              messages.map((m) => {
                const isActiveStream = m.id === streamingId;
                return (
                  <Card
                    key={m.id}
                    surface={m.role === 'user' ? 'paper-2' : 'paper'}
                    className="p-3.5"
                  >
                    <p className="type-label text-ink-2">
                      {m.role === 'user' ? t.reading.you : t.reading.mirror}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-ink">
                      {m.role === 'assistant' ? sanitizePlainAiText(m.text) : m.text}
                      {isActiveStream && (
                        <span
                          aria-hidden="true"
                          className={`ml-0.5 inline-block h-3.5 w-0.5 bg-cinnabar align-middle ${
                            reducedMotion ? '' : 'animate-pulse'
                          }`}
                        />
                      )}
                    </p>
                  </Card>
                );
              })
            )}

            {errorState && !isStreaming && (
              <div className="flex items-center justify-between gap-3 rounded-card border border-cinnabar/40 bg-paper-2 px-3.5 py-2.5">
                <span className="text-xs text-cinnabar">{errorState.message}</span>
                <Button variant="secondary" size="sm" onClick={handleRetry}>
                  {t.reading.followUpRetry}
                </Button>
              </div>
            )}

            {atLimit && !isStreaming && (
              <div className="space-y-2.5 rounded-card border border-line bg-paper-2 p-3.5">
                <p className="text-xs leading-relaxed text-ink-2">
                  {t.reading.followUpLimitNotice}
                </p>
                <Link to="/cast" onClick={onClose} className="inline-block">
                  <Button variant="secondary" size="sm">
                    {t.reading.followUpNewCastBtn}
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {!atLimit && (
            <>
              <div className="flex flex-wrap gap-1.5">
                {script.turns.map((turn, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={isStreaming}
                    onClick={() => askPrompt(turn.userPrompt)}
                    className="min-h-[44px] rounded-pill border border-line bg-paper-2 px-3.5 py-2 text-left text-xs text-ink transition-colors hover:border-ink disabled:opacity-50"
                  >
                    {turn.userPrompt}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmitCustom} className="flex gap-2 border-t border-line pt-3">
                <input
                  type="text"
                  value={customInput}
                  disabled={isStreaming}
                  onChange={(e) => setCustomInput(e.target.value)}
                  placeholder={t.reading.followUpPlaceholder}
                  className="min-h-[44px] flex-1 rounded-card border border-line bg-paper-2 px-3 py-2 text-base text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none disabled:opacity-50"
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={!customInput.trim() || isStreaming}
                >
                  {t.reading.askBtn}
                </Button>
              </form>
            </>
          )}
        </div>
      </Gate>
    </Sheet>
  );
}
