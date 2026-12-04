import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ActionAnchors,
  EasternRoots,
  FollowUpSheet,
  ReadingHeader,
  ShiftingTo,
} from '../components/reading';
import { Button, Card, Sheet, Tag } from '../components/ui';
import { getHexagramById } from '../engine';
import { useAppStore } from '../store/useAppStore';

export function ReadingPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const journal = useAppStore((s) => s.journal);
  const tempReadings = useAppStore((s) => s.tempReadings);
  const saveToJournal = useAppStore((s) => s.saveToJournal);

  const record = journal.find((r) => r.id === id) ?? (id ? tempReadings[id] : undefined);
  const alreadySaved = Boolean(record && journal.some((r) => r.id === record.id));

  const [followUpOpen, setFollowUpOpen] = useState(false);
  const [echoSheetOpen, setEchoSheetOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  if (!record) {
    return (
      <div className="space-y-4 py-8">
        <p className="type-label text-ink-2">Reading Not Found</p>
        <h1 className="type-h2">This session has expired or was cleared.</h1>
        <Link to="/cast" className="inline-block">
          <Button variant="primary">Cast a New Hexagram</Button>
        </Link>
      </div>
    );
  }

  const primary = getHexagramById(record.primaryHexagramId);
  const relating = record.relatingHexagramId
    ? getHexagramById(record.relatingHexagramId)
    : undefined;

  if (!primary) {
    return null;
  }

  const lineValues = record.lines.map((l) => l.value);

  const handleSave = (echoDays?: 7 | 30) => {
    saveToJournal(record, echoDays);
    setEchoSheetOpen(false);
    setSavedNotice(true);
  };

  return (
    <div className="space-y-8 pb-6">
      <ReadingHeader
        hexagram={primary}
        lines={lineValues}
        question={record.question}
      />

      {primary.modern.curated && primary.modern.actionAdvice && (
        <ActionAnchors actionAdvice={primary.modern.actionAdvice} />
      )}

      {relating && record.changingLines.length > 0 ? (
        <ShiftingTo
          primary={primary}
          relating={relating}
          lines={lineValues}
          changingLines={record.changingLines}
        />
      ) : (
        <Card surface="paper" className="space-y-1.5 border-t border-line">
          <span className="type-label text-ink-2">No Moving Lines · Static Hexagram</span>
          <p className="font-serif text-lg text-ink">
            Stable situation — deepen where you stand.
          </p>
          <p className="text-xs text-ink-2">
            No lines are turning into a second hexagram. Focus on mastering the posture of {primary.base.id} {primary.base.pinyin}.
          </p>
        </Card>
      )}

      <EasternRoots
        hexagram={primary}
        changingLines={record.changingLines}
      />

      {/* Follow-up & Save Actions */}
      <section className="space-y-3 border-t border-line pt-5">
        <Button
          variant="secondary"
          size="lg"
          onClick={() => setFollowUpOpen(true)}
        >
          Ask a Follow-up
        </Button>

        <div className="grid grid-cols-2 gap-2.5">
          <Button
            variant={alreadySaved ? 'secondary' : 'primary'}
            size="md"
            onClick={() => handleSave()}
          >
            {alreadySaved ? 'Saved in Journal' : 'Save to Journal'}
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={() => setEchoSheetOpen(true)}
          >
            Set an Echo
          </Button>
        </div>

        {(savedNotice || alreadySaved) && (
          <div className="flex items-center justify-between pt-1">
            <Tag tone="cinnabar">
              {record.echo ? 'Saved · Echo scheduled' : 'Saved locally'}
            </Tag>
            <button
              type="button"
              onClick={() => navigate(`/journal/${record.id}`)}
              className="type-label text-ink underline underline-offset-4"
            >
              Open in Journal
            </button>
          </div>
        )}
      </section>

      <FollowUpSheet
        open={followUpOpen}
        onClose={() => setFollowUpOpen(false)}
        hexagramId={primary.base.id}
        hexagramName={`${primary.base.id} ${primary.base.pinyin}`}
      />

      <Sheet
        open={echoSheetOpen}
        onClose={() => setEchoSheetOpen(false)}
        title="Schedule an Echo Check-in"
      >
        <div className="space-y-4">
          <p className="type-body text-ink-2">
            Save this reading to your Journal and set a calm reminder to log what you decided and how it unfolded.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="primary" onClick={() => handleSave(7)}>
              Echo in 7 Days
            </Button>
            <Button variant="secondary" onClick={() => handleSave(30)}>
              Echo in 30 Days
            </Button>
          </div>
        </div>
      </Sheet>
    </div>
  );
}
