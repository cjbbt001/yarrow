import { useEffect, useRef, useState } from 'react';
import { getFollowUpScript } from '../../engine';
import { useEffectiveReducedMotion } from '../../store/useAppStore';
import { Button, Card, Paywall, Sheet } from '../ui';

export interface FollowUpSheetProps {
  open: boolean;
  onClose: () => void;
  hexagramId: number;
  hexagramName: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const GENERIC_CUSTOM_REPLY =
  'Hold the next 72 hours lightly. Separate what is genuinely within your hands today—your attention, preparation, and honesty—from external timing you cannot rush.';

export function FollowUpSheet({
  open,
  onClose,
  hexagramId,
  hexagramName,
}: FollowUpSheetProps) {
  const reducedMotion = useEffectiveReducedMotion();
  const script = getFollowUpScript(hexagramId);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [typingId, setTypingId] = useState<string | null>(null);
  const [typedLength, setTypedLength] = useState(0);
  const [customInput, setCustomInput] = useState('');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setMessages([]);
    setTypingId(null);
    setTypedLength(0);
    setCustomInput('');
  }, [hexagramId]);

  useEffect(() => {
    if (!typingId) return;
    const msg = messages.find((m) => m.id === typingId);
    if (!msg) return;
    if (reducedMotion || typedLength >= msg.text.length) {
      setTypingId(null);
      return;
    }
    timerRef.current = window.setTimeout(() => {
      setTypedLength((n) => n + 2);
    }, 25); // ~40–80 chars/sec crisp typewriter
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [messages, reducedMotion, typedLength, typingId]);

  const askPrompt = (prompt: string, reply: string) => {
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: prompt,
    };
    const assistantId = `a-${Date.now() + 1}`;
    const assistantMsg: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      text: reply,
    };
    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    if (reducedMotion) {
      setTypingId(null);
      setTypedLength(reply.length);
    } else {
      setTypingId(assistantId);
      setTypedLength(0);
    }
  };

  const handleSubmitCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customInput.trim();
    if (!trimmed) return;
    setCustomInput('');
    askPrompt(trimmed, GENERIC_CUSTOM_REPLY);
  };

  return (
    <Sheet open={open} onClose={onClose} title={`Follow-up · ${hexagramName}`}>
      <Paywall valueNote="Ask situational follow-ups tailored to your hexagram and moving lines.">
        <div className="space-y-4">
          <div className="max-h-[42vh] space-y-3 overflow-y-auto pr-1">
            {messages.length === 0 ? (
              <p className="type-body text-ink-2">
                Select a question below or type your own to unpack how this hexagram applies to your week.
              </p>
            ) : (
              messages.map((m) => {
                const isTyping = m.id === typingId;
                const display = isTyping ? m.text.slice(0, typedLength) : m.text;
                return (
                  <Card
                    key={m.id}
                    surface={m.role === 'user' ? 'paper-2' : 'paper'}
                    onClick={() => {
                      if (isTyping) {
                        setTypedLength(m.text.length);
                        setTypingId(null);
                      }
                    }}
                    className={`p-3.5 ${isTyping ? 'cursor-pointer' : ''}`}
                  >
                    <p className="type-label text-ink-2">
                      {m.role === 'user' ? 'You' : 'Mirror'}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-ink">
                      {display}
                      {isTyping && <span className="ml-0.5 text-cinnabar">|</span>}
                    </p>
                  </Card>
                );
              })
            )}
          </div>

          {/* Preset Follow-up Pills */}
          <div className="flex flex-wrap gap-1.5">
            {script.turns.map((turn, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => askPrompt(turn.userPrompt, turn.assistantReply)}
                className="rounded-pill border border-line bg-paper-2 px-3 py-1.5 text-left text-xs text-ink hover:border-ink"
              >
                {turn.userPrompt}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmitCustom} className="flex gap-2 border-t border-line pt-3">
            <input
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder="Ask a follow-up..."
              className="flex-1 border border-line bg-paper-2 px-3 py-2 text-sm text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none rounded-card"
            />
            <Button type="submit" variant="primary" size="sm" disabled={!customInput.trim()}>
              Ask
            </Button>
          </form>
        </div>
      </Paywall>
    </Sheet>
  );
}
