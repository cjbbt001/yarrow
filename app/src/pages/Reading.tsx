import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { track } from '../analytics';
import type { ReadingSchool } from '../ai';
import {
  AIReadingPanel,
  ActionAnchors,
  EasternRoots,
  FollowUpSheet,
  ReadingHeader,
  ShiftingTo,
} from '../components/reading';
import { Button, Card, Sheet, Tag } from '../components/ui';
import { getHexagramById } from '../engine';
import { localizeHexagram, useT } from '../i18n';
import { useAppStore } from '../store/useAppStore';

export function ReadingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, locale } = useT();

  const journal = useAppStore((s) => s.journal);
  const tempReadings = useAppStore((s) => s.tempReadings);
  const saveToJournal = useAppStore((s) => s.saveToJournal);

  const record = journal.find((r) => r.id === id) ?? (id ? tempReadings[id] : undefined);
  const alreadySaved = Boolean(record && journal.some((r) => r.id === record.id));

  const [followUpOpen, setFollowUpOpen] = useState(false);
  const [followUpSchool, setFollowUpSchool] = useState<ReadingSchool>('zhuxi');
  const [echoSheetOpen, setEchoSheetOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!record) return;
    track('reading_view', { hexagramId: record.primaryHexagramId });
  }, [record?.id]);

  if (!record) {
    return (
      <div className="space-y-4 py-8">
        <p className="type-label text-ink-2">{t.reading.notFoundLabel}</p>
        <h1 className="type-h2">{t.reading.notFoundTitle}</h1>
        <Link to="/cast" className="inline-block">
          <Button variant="primary">{t.reading.castNew}</Button>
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
  const lineValues = record.lines.map((l) => l.value);

  const handleSave = (echoDays?: 7 | 30) => {
    saveToJournal(record, echoDays);
    track('journal_save', { echoDays: echoDays ?? 0 });
    setEchoSheetOpen(false);
    setSavedNotice(true);
  };

  return (
    <div className="space-y-8 pb-6">
      <section className="space-y-2.5 border-b border-line pb-4">
        <div className="grid grid-cols-2 gap-2.5">
          <Button
            variant="secondary"
            size="md"
            className="bg-paper"
            onClick={() => handleSave()}
          >
            {alreadySaved ? t.reading.savedInJournal : t.reading.saveToJournal}
          </Button>
          <Button
            variant="secondary"
            size="md"
            className="border-cinnabar/40 bg-paper text-cinnabar hover:border-cinnabar"
            onClick={() => setEchoSheetOpen(true)}
          >
            {t.reading.setAnEcho}
          </Button>
        </div>

        {(savedNotice || alreadySaved) && (
          <div className="flex items-center justify-between pt-0.5">
            <Tag tone="cinnabar">
              {record.echo ? t.reading.savedEchoScheduled : t.reading.savedLocally}
            </Tag>
            <button
              type="button"
              onClick={() => navigate(`/journal/${record.id}`)}
              className="type-label -mr-2 inline-flex min-h-[44px] min-w-[44px] items-center px-2 text-ink underline underline-offset-4"
            >
              {t.reading.openInJournal}
            </button>
          </div>
        )}
      </section>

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
          <span className="type-label text-ink-2">{t.reading.staticLabel}</span>
          <p className="font-serif text-lg text-ink">{t.reading.staticTitle}</p>
          <p className="text-xs text-ink-2">
            {t.reading.staticDesc} {primary.base.id}{' '}
            {locale === 'zh' ? primary.base.chineseName : primary.base.pinyin}.
          </p>
        </Card>
      )}

      <EasternRoots hexagram={primary} changingLines={record.changingLines} />

      <AIReadingPanel
        hexagramId={primary.base.id}
        hexagramName={`${primary.base.id} ${
          locale === 'zh' ? primary.base.chineseName : primary.base.pinyin
        }`}
        relatingId={relating?.base.id}
        changingLines={record.changingLines}
        question={record.question}
        onOpenFollowUp={(selected) => {
          setFollowUpSchool(selected);
          setFollowUpOpen(true);
        }}
      />

      <FollowUpSheet
        open={followUpOpen}
        onClose={() => setFollowUpOpen(false)}
        hexagramId={primary.base.id}
        hexagramName={`${primary.base.id} ${
          locale === 'zh' ? primary.base.chineseName : primary.base.pinyin
        }`}
        relatingId={relating?.base.id}
        changingLines={record.changingLines}
        question={record.question}
        school={followUpSchool}
      />

      <Sheet
        open={echoSheetOpen}
        onClose={() => setEchoSheetOpen(false)}
        title={t.reading.echoSheetTitle}
      >
        <div className="space-y-4">
          <p className="type-body text-ink-2">{t.reading.echoSheetDesc}</p>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="primary" onClick={() => handleSave(7)}>
              {t.reading.echo7Days}
            </Button>
            <Button variant="secondary" onClick={() => handleSave(30)}>
              {t.reading.echo30Days}
            </Button>
          </div>
        </div>
      </Sheet>
    </div>
  );
}
