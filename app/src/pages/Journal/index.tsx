import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { HexagramGlyph } from '../../components/hexagram';
import { Card, Paywall, Tag } from '../../components/ui';
import { getHexagramById } from '../../engine';
import { resolveEchoStatus, useAppStore } from '../../store/useAppStore';

function formatShortDate(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(iso));
}

export function JournalPage() {
  const journal = useAppStore((s) => s.journal);
  const seedJournalIfNeeded = useAppStore((s) => s.seedJournalIfNeeded);

  useEffect(() => {
    seedJournalIfNeeded();
  }, [seedJournalIfNeeded]);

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
      topTag,
      topCount,
    };
  }, [journal]);

  return (
    <div className="space-y-6 pb-4">
      <div className="space-y-1">
        <p className="type-label text-ink-2">Reflection Archive</p>
        <h1 className="type-display">Journal</h1>
      </div>

      {cycleSummary && (
        <Card surface="paper-2" className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="type-label text-ink-2">30-Day Pattern</span>
            <Tag>{cycleSummary.topTag}</Tag>
          </div>
          <p className="font-serif text-lg leading-snug text-ink">
            Your last 30 days: {cycleSummary.topCount} of {cycleSummary.total} casts leaned “{cycleSummary.topTag}”.
          </p>

          <Paywall valueNote="See how your decision posture shifts across career, study, and calm over 30 days.">
            <div className="space-y-2">
              <p className="type-body text-ink-2">
                Repeated “{cycleSummary.topTag}” readings tend to appear right before you consolidate scattered commitments. Look back at your due Echo entries before starting a new push.
              </p>
            </div>
          </Paywall>
        </Card>
      )}

      <div className="space-y-3">
        {journal.map((record) => {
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
                      {formatShortDate(record.createdAt)}
                    </span>
                    {echoStatus === 'due' && <Tag tone="cinnabar">Echo Due</Tag>}
                    {echoStatus === 'pending' && <Tag>Echo Scheduled</Tag>}
                    {echoStatus === 'done' && <Tag tone="ink">Echo Logged</Tag>}
                  </div>

                  <p className="line-clamp-2 text-sm font-medium leading-snug text-ink">
                    {record.question}
                  </p>

                  {primary && (
                    <p className="text-xs text-ink-2">
                      {primary.base.id} {primary.base.pinyin}
                      {relating
                        ? ` → ${relating.base.id} ${relating.base.pinyin}`
                        : ' · Static'}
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
    </div>
  );
}
