import { useMemo, useState } from 'react';
import { Button, Card } from '../../components/ui';
import { getScenarios } from '../../engine';
import { localizeScenario, useT } from '../../i18n';
import { useAppStore } from '../../store/useAppStore';
import type { Scenario } from '../../types';

export interface AskStepProps {
  onBegin: (payload: {
    question: string;
    category?: Scenario['category'];
    scenarioId?: string;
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

    onBegin({
      question: trimmed || t.cast.defaultOpenQuestion,
      category: selectedScenario?.category,
      scenarioId: selectedScenario?.id,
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
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 text-[11px] uppercase tracking-[0.06em] text-ink-2 hover:text-ink"
            >
              {t.cast.discard}
            </button>
          </div>
        </Card>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="type-label text-ink-2">
            {settings.castMethod === 'yarrow'
              ? t.cast.methodYarrow
              : settings.castMethod === 'manual'
              ? t.cast.methodManual
              : t.cast.methodCoins}
          </span>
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
          className="w-full resize-none rounded-card border border-line bg-paper-2 px-4 py-3.5 text-base leading-relaxed text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none"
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
            className="inline-flex min-h-[44px] items-center justify-center py-2 text-center text-xs tracking-[0.04em] text-ink-2 underline underline-offset-4 hover:text-ink"
          >
            {t.cast.castWithoutQuestion}
          </button>
        </div>
      </div>

      <section className="space-y-3 border-t border-line pt-5">
        <div className="flex items-baseline justify-between">
          <h2 className="type-label text-ink-2">{t.cast.orPickMoment}</h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {scenarios.map((sc) => {
            const isSelected = selectedScenario?.id === sc.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => handleSelectScenario(sc)}
                className={`inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 rounded-pill border px-3.5 py-2 text-left text-xs transition-colors ${
                  isSelected
                    ? 'border-ink bg-ink text-paper'
                    : 'border-line bg-paper-2 text-ink hover:border-ink'
                }`}
              >
                <span>{sc.label}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
