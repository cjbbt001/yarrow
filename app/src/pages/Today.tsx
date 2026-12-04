import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, Tag } from '../components/ui';
import { getDailyGanzhi } from '../engine';
import { getDueEchoRecords, useAppStore } from '../store/useAppStore';

export function TodayPage() {
  const journal = useAppStore((s) => s.journal);
  const seedJournalIfNeeded = useAppStore((s) => s.seedJournalIfNeeded);

  useEffect(() => {
    seedJournalIfNeeded();
  }, [seedJournalIfNeeded]);

  const daily = useMemo(() => getDailyGanzhi(new Date()), []);
  const dueEchoes = useMemo(() => getDueEchoRecords(journal), [journal]);
  const nextDue = dueEchoes[0];

  return (
    <div className="flex min-h-[calc(100dvh-11rem)] flex-col justify-between gap-4">
      {/* Top Daily Ganzhi & Subtle Ink Ripple Art */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="type-label text-ink-2">Today’s Qi · {daily.dateLabel}</p>
            <div className="flex items-baseline gap-2.5">
              <span className="type-zh text-2xl font-medium text-ink">
                {daily.ganzhiZh}
              </span>
              <span className="font-serif text-xl text-ink">{daily.pinyin}</span>
            </div>
            <p className="type-label text-cinnabar">{daily.elementalPair}</p>
          </div>

          <img
            src="./assets/onboarding-mirror.jpg"
            alt=""
            aria-hidden="true"
            className="h-20 w-20 shrink-0 rounded-full border border-line object-cover mix-blend-multiply"
          />
        </div>

        {/* Five-Element Climate Card */}
        <Card surface="paper-2" className="space-y-3.5 p-4">
          <p className="font-serif text-[21px] leading-snug text-ink">
            {daily.climate}
          </p>

          <div className="grid grid-cols-2 gap-3 border-t border-line pt-3">
            <div className="space-y-0.5">
              <span className="type-label text-ink">Lean into</span>
              <p className="text-xs leading-relaxed text-ink-2">{daily.leanInto}</p>
            </div>
            <div className="space-y-0.5">
              <span className="type-label text-ink-2">Hold back</span>
              <p className="text-xs leading-relaxed text-ink-2">{daily.holdBack}</p>
            </div>
          </div>
        </Card>

        {/* Due Echo Reminder Strip (if any) */}
        {nextDue && (
          <Link to={`/journal/${nextDue.id}`} className="block">
            <Card
              surface="paper"
              className="flex items-center justify-between gap-3 border-cinnabar/40 px-4 py-3 transition-colors hover:border-cinnabar"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-2">
                  <Tag tone="cinnabar">Echo Due</Tag>
                  <span className="text-[11px] text-ink-2">Check-in ready</span>
                </div>
                <p className="truncate text-xs font-medium text-ink">
                  {nextDue.question}
                </p>
              </div>
              <span className="type-label shrink-0 text-cinnabar">Reflect →</span>
            </Card>
          </Link>
        )}
      </div>

      {/* Primary Oracle CTA anchored cleanly in single screen */}
      <div className="space-y-2.5 pt-2">
        <Link to="/cast" className="block">
          <Button variant="primary" size="lg">
            Ask the Oracle
          </Button>
        </Link>
        <p className="text-center text-[11px] text-ink-3">
          Deterministic casting · Private on this device
        </p>
      </div>
    </div>
  );
}
