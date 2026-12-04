import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ActionAnchors,
  EasternRoots,
  ReadingHeader,
  ShiftingTo,
} from '../../components/reading';
import { Button, Card, Tag } from '../../components/ui';
import { getHexagramById } from '../../engine';
import { localizeHexagram, localizeJournalRecord, useT } from '../../i18n';
import { resolveEchoStatus, useAppStore } from '../../store/useAppStore';

export function JournalDetailPage() {
  const { id } = useParams();
  const { t, locale } = useT();
  const journal = useAppStore((s) => s.journal);
  const seedJournalIfNeeded = useAppStore((s) => s.seedJournalIfNeeded);
  const saveEchoReflection = useAppStore((s) => s.saveEchoReflection);

  useEffect(() => {
    seedJournalIfNeeded();
  }, [seedJournalIfNeeded]);

  const rawRecord = journal.find((r) => r.id === id);
  const record = rawRecord ? localizeJournalRecord(rawRecord, locale) : undefined;
  const [decision, setDecision] = useState(record?.echo?.decision ?? '');
  const [outcome, setOutcome] = useState(record?.echo?.outcome ?? '');
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    if (record) {
      setDecision(record.echo?.decision ?? '');
      setOutcome(record.echo?.outcome ?? '');
    }
  }, [record?.id, locale]);

  if (!record) {
    return (
      <div className="space-y-4 py-8">
        <p className="type-label text-ink-2">{t.journal.entryNotFoundLabel}</p>
        <h1 className="type-h2">{t.journal.entryNotFoundTitle}</h1>
        <Link to="/journal" className="inline-block">
          <Button variant="secondary">{t.journal.backToJournal}</Button>
        </Link>
      </div>
    );
  }

  const rawPrimary = getHexagramById(record.primaryHexagramId);
  const rawRelating = record.relatingHexagramId
    ? getHexagramById(record.relatingHexagramId)
    : undefined;
  if (!rawPrimary) return null;

  const primary = localizeHexagram(rawPrimary, locale);
  const relating = rawRelating ? localizeHexagram(rawRelating, locale) : undefined;

  const echoStatus = resolveEchoStatus(record.echo);
  const lineValues = record.lines.map((l) => l.value);

  const handleSaveEcho = (e: React.FormEvent) => {
    e.preventDefault();
    if (!decision.trim() && !outcome.trim()) return;
    saveEchoReflection(record.id, decision, outcome);
    setSavedBanner(true);
  };

  return (
    <div className="space-y-8 pb-6">
      <ReadingHeader
        hexagram={primary}
        lines={lineValues}
        question={record.question}
      />

      <section className="space-y-3 border-t border-line pt-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="type-label text-cinnabar">{t.journal.echoCheckInLabel}</p>
            <h2 className="type-h2 mt-1">{t.journal.echoCheckInTitle}</h2>
          </div>
          {echoStatus === 'due' && <Tag tone="cinnabar">{t.journal.statusDue}</Tag>}
          {echoStatus === 'done' && <Tag tone="ink">{t.journal.statusDone}</Tag>}
          {echoStatus === 'pending' && <Tag>{t.journal.statusPending}</Tag>}
        </div>

        <Card surface="paper-2">
          <form onSubmit={handleSaveEcho} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="echo-decision" className="type-label text-ink-2">
                {t.journal.decisionLabel}
              </label>
              <textarea
                id="echo-decision"
                rows={2}
                value={decision}
                onChange={(e) => {
                  setDecision(e.target.value);
                  setSavedBanner(false);
                }}
                placeholder={t.journal.decisionPlaceholder}
                className="w-full resize-none border border-line bg-paper px-3 py-2.5 text-sm text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none rounded-card"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="echo-outcome" className="type-label text-ink-2">
                {t.journal.outcomeLabel}
              </label>
              <textarea
                id="echo-outcome"
                rows={2}
                value={outcome}
                onChange={(e) => {
                  setOutcome(e.target.value);
                  setSavedBanner(false);
                }}
                placeholder={t.journal.outcomePlaceholder}
                className="w-full resize-none border border-line bg-paper px-3 py-2.5 text-sm text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none rounded-card"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={!decision.trim() && !outcome.trim()}
              >
                {t.journal.saveCheckIn}
              </Button>
              {savedBanner && (
                <span className="type-label text-cinnabar">{t.journal.savedLocally}</span>
              )}
            </div>
          </form>
        </Card>
      </section>

      {primary.modern.curated && primary.modern.actionAdvice && (
        <ActionAnchors actionAdvice={primary.modern.actionAdvice} />
      )}

      {relating && record.changingLines.length > 0 && (
        <ShiftingTo
          primary={primary}
          relating={relating}
          lines={lineValues}
          changingLines={record.changingLines}
        />
      )}

      <EasternRoots hexagram={primary} changingLines={record.changingLines} />
    </div>
  );
}
