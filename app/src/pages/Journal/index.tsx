import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { HexagramGlyph } from '../../components/hexagram';
import { HexagramCalendar } from '../../components/journal/HexagramCalendar';
import { toLocalDateKey } from '../../store/journalCalendar';
import { Button, Card, Gate, Tag } from '../../components/ui';
import { getHexagramById } from '../../engine';
import { localizeEnergyTag, useT } from '../../i18n';
import { resolveEchoStatus, useAppStore } from '../../store/useAppStore';

function formatShortDate(iso: string, locale: 'en' | 'zh'): string {
  return new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(iso));
}

export function JournalPage() {
  const { t, locale } = useT();
  const journal = useAppStore((s) => s.journal);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const visibleJournal = useMemo(() => {
    if (!selectedDate) return journal;
    return journal.filter((r) => {
      const parsed = new Date(r.createdAt);
      return !Number.isNaN(parsed.getTime()) && toLocalDateKey(parsed) === selectedDate;
    });
  }, [journal, selectedDate]);

  const cycleSummary = useMemo(() => {
    const cutoff = Date.now() - 30 * 86_400_000;
    const recent = journal.filter((r) => new Date(r.createdAt).getTime() >= cutoff);
    if (recent.length === 0) return null;

    const counts: Record<string, number> = {};
    for (const r of recent) {
      const tag = getHexagramById(r.primaryHexagramId)?.modern.energyTag ?? 'Hold';
      counts[tag] = (counts[tag] ?? 0) + 1;
    }

    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const [topTag, topCount] = sorted[0];
    return {
      total: recent.length,
      topTag: topTag as 'Expand' | 'Hold' | 'Pivot' | 'Rest',
      topCount,
    };
  }, [journal]);

  const localizedTag = cycleSummary
    ? localizeEnergyTag(cycleSummary.topTag, locale)
    : '';

  return (
    <div className="space-y-6 pb-4">
      <div className="space-y-1">
        <p className="type-label text-ink-2">{t.journal.archiveLabel}</p>
        <h1 className="type-display">{t.journal.title}</h1>
      </div>

      <HexagramCalendar
        journal={journal}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
      />

      {selectedDate && (
        <div className="flex items-center justify-between border-b border-line pb-2">
          <span className="type-label text-cinnabar">
            {t.journal.calendarDaySummary(selectedDate, visibleJournal.length)}
          </span>
          <button
            type="button"
            onClick={() => setSelectedDate(null)}
            className="type-label inline-flex min-h-[44px] items-center px-2 text-ink-2 underline underline-offset-4 hover:text-ink"
          >
            {t.journal.calendarClearFilter}
          </button>
        </div>
      )}

      {cycleSummary && (
        <Card surface="paper-2" className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="type-label text-ink-2">{t.journal.patternLabel}</span>
            <Tag>{localizedTag}</Tag>
          </div>
          <p className="font-serif text-lg leading-snug text-ink">
            {t.journal.patternSummary(cycleSummary.topCount, cycleSummary.total, localizedTag)}
          </p>

          <Gate feature="patterns">
            <div className="space-y-2">
              <p className="type-body text-ink-2">
                {t.journal.patternLockedBody(localizedTag)}
              </p>
            </div>
          </Gate>
        </Card>
      )}

      {journal.length === 0 ? (
        <Card surface="paper-2" className="flex flex-col items-center gap-4 py-8 text-center">
          <HexagramGlyph
            lines={[]}
            size="md"
            animated={false}
            showEmptyGuides
            showChangingDot={false}
          />
          <div className="max-w-[260px] space-y-1.5">
            <h2 className="type-h2 text-ink">{t.journal.emptyTitle}</h2>
            <p className="text-xs leading-relaxed text-ink-2">{t.journal.emptyDesc}</p>
          </div>
          <Link to="/cast" className="w-full pt-1">
            <Button variant="primary" size="lg">
              {t.journal.emptyCta}
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-3">
          {visibleJournal.map((record) => {
            const primary = getHexagramById(record.primaryHexagramId);
            const relating = record.relatingHexagramId
              ? getHexagramById(record.relatingHexagramId)
              : undefined;
            const echoStatus = resolveEchoStatus(record.echo);

            return (
              <Link key={record.id} to={`/journal/${record.id}`} className="block">
                <Card
                  surface="paper"
                  className="flex items-center justify-between gap-4 p-4 transition-colors hover:border-ink"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="type-label text-ink-3">
                        {formatShortDate(record.createdAt, locale)}
                      </span>
                      {echoStatus === 'due' && <Tag tone="cinnabar">{t.journal.echoDue}</Tag>}
                      {echoStatus === 'pending' && <Tag>{t.journal.echoScheduled}</Tag>}
                      {echoStatus === 'done' && <Tag tone="ink">{t.journal.echoLogged}</Tag>}
                    </div>

                    <p className="line-clamp-2 text-sm font-medium leading-snug text-ink">
                      {record.question}
                    </p>

                    {primary && (
                      <p className="text-xs text-ink-2">
                        {primary.base.id} {locale === 'zh' ? primary.base.chineseName : primary.base.pinyin}
                        {relating
                          ? ` → ${relating.base.id} ${
                              locale === 'zh' ? relating.base.chineseName : relating.base.pinyin
                            }`
                          : ` · ${t.journal.staticTag}`}
                      </p>
                    )}
                  </div>

                  <div className="shrink-0">
                    <HexagramGlyph
                      lines={record.lines.map((l) => l.value)}
                      size="sm"
                      animated={false}
                      showChangingDot={false}
                    />
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
