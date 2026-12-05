import { useEffect, useMemo, useRef, useState } from 'react';
import {
  READING_SCHOOLS,
  computeSchoolMeta,
  getAIProvider,
  hasByokKey,
  sanitizePlainAiText,
  type AIContext,
  type ReadingSchool,
} from '../../ai';
import { useT } from '../../i18n';
import { useEffectiveReducedMotion } from '../../store/useAppStore';
import { ByokConfigCard } from '../ai/ByokConfigCard';
import { Button, Card, Tag } from '../ui';

export interface AIReadingPanelProps {
  hexagramId: number;
  hexagramName: string;
  relatingId?: number;
  changingLines: number[];
  question: string;
  onOpenFollowUp: (school: ReadingSchool) => void;
}

export function AIReadingPanel({
  hexagramId,
  hexagramName,
  relatingId,
  changingLines,
  question,
  onOpenFollowUp,
}: AIReadingPanelProps) {
  const { t, locale } = useT();
  const reducedMotion = useEffectiveReducedMotion();

  const [school, setSchool] = useState<ReadingSchool>('zhuxi');
  const [output, setOutput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [usedFallback, setUsedFallback] = useState(false);
  const [usingByok, setUsingByok] = useState(() => hasByokKey());
  const [showByokDrawer, setShowByokDrawer] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const schoolMeta = useMemo(
    () =>
      computeSchoolMeta({
        hexagramId,
        relatingId,
        changingLines,
        school,
        locale,
      }),
    [hexagramId, relatingId, changingLines, school, locale],
  );

  const cancelStream = () => {
    abortRef.current?.abort();
    abortRef.current = null;
  };

  useEffect(() => {
    return () => cancelStream();
  }, []);

  const handleSelectSchool = (next: ReadingSchool) => {
    if (next === school) return;
    cancelStream();
    setIsStreaming(false);
    setSchool(next);
    setOutput('');
    setUsedFallback(false);
    setErrorMsg(null);
  };

  const runInterpret = async () => {
    cancelStream();
    const controller = new AbortController();
    abortRef.current = controller;

    setOutput('');
    setErrorMsg(null);
    const activeByok = hasByokKey();
    setUsingByok(activeByok);
    setUsedFallback(!activeByok && import.meta.env.VITE_AI_MODE !== 'remote');
    setIsStreaming(true);

    const ctx: AIContext = {
      hexagramId,
      relatingId,
      changingLines,
      question,
      locale,
      school,
      mode: 'interpret',
    };

    const userPrompt =
      locale === 'zh'
        ? `请用「${t.reading.schools[school].name}」解读第 ${hexagramId} 卦（${hexagramName}）。问题：${question}`
        : `Interpret Hexagram #${hexagramId} (${hexagramName}) using ${t.reading.schools[school].name}. Question: ${question}`;

    try {
      const provider = getAIProvider();
      for await (const delta of provider.followUp(
        ctx,
        [{ role: 'user', content: userPrompt }],
        controller.signal,
        {
          onFallback: () => setUsedFallback(true),
        },
      )) {
        if (controller.signal.aborted) break;
        setOutput((prev) => prev + delta);
      }
    } catch (err) {
      const isAbort =
        controller.signal.aborted ||
        (err instanceof Error && err.name === 'AbortError');
      if (!isAbort) {
        setErrorMsg(t.reading.followUpError);
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setIsStreaming(false);
    }
  };

  return (
    <section className="space-y-4 border-t border-line pt-6">
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className="type-label text-cinnabar">{t.reading.aiPanelLabel}</span>
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {usingByok && <Tag tone="cinnabar">{t.reading.aiByokBadge}</Tag>}
            {output && !usingByok && (
              <Tag tone={usedFallback ? 'default' : 'cinnabar'}>
                {usedFallback ? t.reading.aiLocalBadge : t.reading.aiLiveBadge}
              </Tag>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between gap-3">
          <h2 className="type-h2 text-ink">{t.reading.aiPanelTitle}</h2>
          <button
            type="button"
            onClick={() => setShowByokDrawer((prev) => !prev)}
            className="inline-flex min-h-[44px] shrink-0 items-center px-2 text-xs font-medium text-ink-2 underline underline-offset-4 hover:text-ink"
          >
            {showByokDrawer ? t.reading.aiByokCloseBtn : t.reading.aiByokToggleBtn}
          </button>
        </div>
        <p className="text-xs leading-relaxed text-ink-2">{t.reading.aiPanelSubtitle}</p>
      </div>

      {showByokDrawer && (
        <ByokConfigCard
          compact
          onChange={(hasKey) => {
            setUsingByok(hasKey);
          }}
        />
      )}

      <div className="grid grid-cols-2 gap-2">
        {READING_SCHOOLS.map((key) => {
          const active = school === key;
          const info = t.reading.schools[key];
          return (
            <button
              key={key}
              type="button"
              onClick={() => handleSelectSchool(key)}
              aria-pressed={active}
              className={`flex min-h-[44px] flex-col items-start justify-center rounded-card border px-3 py-2 text-left transition-colors ${
                active
                  ? 'border-ink bg-ink text-paper'
                  : 'border-line bg-paper text-ink hover:border-ink'
              }`}
            >
              <span className="text-xs font-medium leading-snug">{info.name}</span>
              <span
                className={`text-[10.5px] leading-tight ${
                  active ? 'text-paper/75' : 'text-ink-3'
                }`}
              >
                {info.tag}
              </span>
            </button>
          );
        })}
      </div>

      <Card surface="paper-2" className="space-y-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="type-label text-ink-2">{schoolMeta.label}</span>
        </div>
        <p className="text-xs font-medium leading-relaxed text-ink">{schoolMeta.formula}</p>
        <p className="text-xs leading-relaxed text-ink-2">{schoolMeta.focus}</p>
      </Card>

      {(output || isStreaming) && (
        <Card surface="paper" className="space-y-2 border-ink/20 p-4">
          <div className="flex items-center justify-between">
            <span className="type-label text-cinnabar">
              {t.reading.mirror} · {t.reading.schools[school].name}
            </span>
            {isStreaming && (
              <button
                type="button"
                onClick={cancelStream}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-pill border border-cinnabar/50 px-3 text-[11px] font-medium text-cinnabar transition-colors hover:bg-cinnabar/5"
              >
                {t.reading.followUpStop}
              </button>
            )}
          </div>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink">
            {sanitizePlainAiText(output)}
            {isStreaming && (
              <span
                aria-hidden="true"
                className={`ml-0.5 inline-block h-3.5 w-0.5 bg-cinnabar align-middle ${
                  reducedMotion ? '' : 'animate-pulse'
                }`}
              />
            )}
          </p>
        </Card>
      )}

      {!output && !isStreaming && !errorMsg && (
        <p className="text-xs leading-relaxed text-ink-3">{t.reading.aiPromptIntro}</p>
      )}

      {errorMsg && !isStreaming && (
        <div className="flex items-center justify-between gap-3 rounded-card border border-cinnabar/40 bg-paper-2 px-3.5 py-2.5">
          <span className="text-xs text-cinnabar">{errorMsg}</span>
          <Button variant="secondary" size="sm" onClick={() => void runInterpret()}>
            {t.reading.followUpRetry}
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <Button
          variant="primary"
          size="md"
          disabled={isStreaming}
          onClick={() => void runInterpret()}
        >
          {output ? t.reading.aiRegenerateBtn : t.reading.aiGenerateBtn}
        </Button>
        <Button
          variant="secondary"
          size="md"
          className="bg-paper"
          onClick={() => onOpenFollowUp(school)}
        >
          {t.reading.askFollowUp}
        </Button>
      </div>
    </section>
  );
}
