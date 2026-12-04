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
import { resolveEchoStatus, useAppStore } from '../../store/useAppStore';

export function JournalDetailPage() {
  const { id } = useParams();
  const journal = useAppStore((s) => s.journal);
  const seedJournalIfNeeded = useAppStore((s) => s.seedJournalIfNeeded);
  const saveEchoReflection = useAppStore((s) => s.saveEchoReflection);

  useEffect(() => {
    seedJournalIfNeeded();
  }, [seedJournalIfNeeded]);

  const record = journal.find((r) => r.id === id);
  const [decision, setDecision] = useState(record?.echo?.decision ?? '');
  const [outcome, setOutcome] = useState(record?.echo?.outcome ?? '');
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    if (record) {
      setDecision(record.echo?.decision ?? '');
      setOutcome(record.echo?.outcome ?? '');
    }
  }, [record?.id]);

  if (!record) {
    return (
      <div className="space-y-4 py-8">
        <p className="type-label text-ink-2">Entry Not Found</p>
        <h1 className="type-h2">No matching journal entry.</h1>
        <Link to="/journal" className="inline-block">
          <Button variant="secondary">Back to Journal</Button>
        </Link>
      </div>
    );
  }

  const primary = getHexagramById(record.primaryHexagramId);
  const relating = record.relatingHexagramId
    ? getHexagramById(record.relatingHexagramId)
    : undefined;
  if (!primary) return null;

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

      {/* Echo Check-in Card */}
      <section className="space-y-3 border-t border-line pt-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="type-label text-cinnabar">Echo Check-in</p>
            <h2 className="type-h2 mt-1">Revisit What Shifted</h2>
          </div>
          {echoStatus === 'due' && <Tag tone="cinnabar">Due</Tag>}
          {echoStatus === 'done' && <Tag tone="ink">Logged</Tag>}
          {echoStatus === 'pending' && <Tag>Scheduled</Tag>}
        </div>

        <Card surface="paper-2">
          <form onSubmit={handleSaveEcho} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="echo-decision" className="type-label text-ink-2">
                What did you decide?
              </label>
              <textarea
                id="echo-decision"
                rows={2}
                value={decision}
                onChange={(e) => {
                  setDecision(e.target.value);
                  setSavedBanner(false);
                }}
                placeholder="Note the choice or small boundary you acted on..."
                className="w-full resize-none border border-line bg-paper px-3 py-2.5 text-sm text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none rounded-card"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="echo-outcome" className="type-label text-ink-2">
                How did it unfold?
              </label>
              <textarea
                id="echo-outcome"
                rows={2}
                value={outcome}
                onChange={(e) => {
                  setOutcome(e.target.value);
                  setSavedBanner(false);
                }}
                placeholder="Capture what surprised you or stayed steady..."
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
                Save Check-in
              </Button>
              {savedBanner && (
                <span className="type-label text-cinnabar">Saved locally</span>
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
