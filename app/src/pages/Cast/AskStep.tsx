import { useMemo, useState } from 'react';
import { Button, Card, Tag } from '../../components/ui';
import { getScenarios } from '../../engine';
import { localizeScenario, useT } from '../../i18n';
import { useAppStore } from '../../store/useAppStore';
import type { Scenario } from '../../types';

export interface AskStepProps {
  onBegin: (payload: {
    question: string;
    category?: Scenario['category'];
    scenarioId?: string;
    seededValues?: Scenario['demoCast'];
  }) => void;
  onResume?: () => void;
}

export function AskStep({ onBegin, onResume }: AskStepProps) {
  const { t, locale } = useT();
  const settings = useAppStore((s) => s.settings);
  const activeCast = useAppStore((s) => s.activeCast);
  const clearActiveCast = useAppStore((s) => s.clearActiveCast);

  const [question, setQuestion] = useState('');
  const [selectedScenario, setSelectedScenario] = useState<Scenario | null>(null);

  const scenarios = useMemo(() => {
    const all = getScenarios().map((s) => localizeScenario(s, locale));
    if (!settings.focusTopic) return all;
    return [
      ...all.filter((s) => s.category === settings.focusTopic),
      ...all.filter((s) => s.category !== settings.focusTopic),
    ];
  }, [locale, settings.focusTopic]);

  const handleSelectScenario = (scenario: Scenario) => {
    setSelectedScenario(scenario);
    setQuestion(scenario.question);
  };

  const handleStart = (allowEmpty = false) => {
    const trimmed = question.trim();
    if (!trimmed && !allowEmpty) return;

    const useDemo =
      settings.demoMode &&
      selectedScenario?.demoCast &&
      trimmed === selectedScenario.question;

    onBegin({
      question: trimmed || t.cast.defaultOpenQuestion,
      category: selectedScenario?.category,
      scenarioId: selectedScenario?.id,
      seededValues: useDemo ? selectedScenario?.demoCast : undefined,
    });
  };

  return (
    <div className="space-y-7 pb-4">
      {activeCast && activeCast.lines.length > 0 && activeCast.lines.length < 6 && onResume && (
        <Card surface="paper-2" className="flex items-center justify-between gap-3 py-3.5">
          <div className="min-w-0">
            <p className="type-label text-cinnabar">
              {t.cast.inProgress} ·{' '}
              {locale === 'zh'
                ? `第 ${activeCast.lines.length} / 6 爻`
                : `Line ${activeCast.lines.length} of 6`}
            </p>
            <p className="mt-0.5 truncate text-xs text-ink-2">{activeCast.question}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button variant="primary" size="sm" onClick={onResume}>
              {t.cast.resume}
            </Button>
            <button
              type="button"
              onClick={clearActiveCast}
              className="text-[11px] uppercase tracking-[0.06em] text-ink-2 hover:text-ink"
            >
              {t.cast.discard}
            </button>
          </div>
        </Card>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="type-label text-ink-2">
            {settings.castMethod === 'yarrow' ? t.cast.methodYarrow : t.cast.methodCoins}
          </span>
          {settings.demoMode && <Tag tone="cinnabar">{t.cast.demoMode}</Tag>}
        </div>
        <h1 className="type-display">{t.cast.askHeading}</h1>
        <p className="type-body text-ink-2">{t.cast.askSubtitle}</p>
      </div>

      <div className="space-y-3">
        <textarea
          rows={3}
          value={question}
          onChange={(e) => {
            setQuestion(e.target.value);
            if (selectedScenario && e.target.value !== selectedScenario.question) {
              setSelectedScenario(null);
            }
          }}
          placeholder={t.cast.placeholder}
          className="w-full resize-none border border-line bg-paper-2 px-4 py-3.5 text-[15px] leading-relaxed text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none rounded-card"
        />

        <div className="flex flex-col gap-2">
          <Button
            variant="primary"
            size="lg"
            disabled={!question.trim()}
            onClick={() => handleStart(false)}
          >
            {t.cast.enterRitual}
          </Button>
          <button
            type="button"
            onClick={() => handleStart(true)}
            className="py-1.5 text-center text-xs tracking-[0.04em] text-ink-2 underline underline-offset-4 hover:text-ink"
          >
            {t.cast.castWithoutQuestion}
          </button>
        </div>
      </div>

      <section className="space-y-3 border-t border-line pt-5">
        <div className="flex items-baseline justify-between">
          <h2 className="type-label text-ink-2">{t.cast.orPickMoment}</h2>
          {settings.demoMode && (
            <span className="text-[11px] text-ink-3">{t.cast.demoHint}</span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {scenarios.map((sc) => {
            const isSelected = selectedScenario?.id === sc.id;
            const isDemo = settings.demoMode && Boolean(sc.demoCast);
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => handleSelectScenario(sc)}
                className={`inline-flex items-center gap-1.5 rounded-pill border px-3.5 py-2 text-left text-xs transition-colors ${
                  isSelected
                    ? 'border-ink bg-ink text-paper'
                    : 'border-line bg-paper-2 text-ink hover:border-ink'
                }`}
              >
                <span>{sc.label}</span>
                {isDemo && (
                  <span
                    className={`rounded-pill px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-[0.06em] ${
                      isSelected
                        ? 'bg-cinnabar text-paper'
                        : 'border border-cinnabar/40 text-cinnabar'
                    }`}
                  >
                    {t.cast.demoTag}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
