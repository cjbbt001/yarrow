import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, Tag } from '../components/ui';
import { getDailyGanzhi } from '../engine';
import { localizeDaily, localizeJournalRecord, useT } from '../i18n';
import { getDueEchoRecords, useAppStore } from '../store/useAppStore';

function CelestialMedallion() {
  return (
    <svg
      width="84"
      height="84"
      viewBox="0 0 84 84"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="42" cy="42" r="41" stroke="var(--line)" strokeWidth="1" />
      <circle cx="42" cy="42" r="28" stroke="var(--line)" strokeWidth="1" />
      <circle cx="42" cy="42" r="13" fill="var(--paper-2)" stroke="var(--line)" strokeWidth="1" />
      <circle cx="42" cy="14" r="3.5" fill="var(--cinnabar)" />
    </svg>
  );
}

export function TodayPage() {
  const { t, locale } = useT();
  const journal = useAppStore((s) => s.journal);
  const seedJournalIfNeeded = useAppStore((s) => s.seedJournalIfNeeded);

  useEffect(() => {
    seedJournalIfNeeded();
  }, [seedJournalIfNeeded]);

  const daily = useMemo(
    () => localizeDaily(getDailyGanzhi(new Date()), locale),
    [locale],
  );
  const dueEchoes = useMemo(() => getDueEchoRecords(journal), [journal]);
  const nextDue = dueEchoes[0] ? localizeJournalRecord(dueEchoes[0], locale) : undefined;
  const recentEntry = journal[0] ? localizeJournalRecord(journal[0], locale) : undefined;

  return (
    <div className="flex min-h-[calc(100dvh-11rem)] flex-col justify-between gap-5">
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4 border-b border-line pb-5">
          <div className="space-y-1.5">
            <p className="type-label text-ink-3">
              {t.today.todaysQi} · {daily.dateLabel}
            </p>
            <div className="flex items-baseline gap-2.5">
              <span className="type-zh text-[28px] font-medium leading-none text-ink">
                {daily.ganzhiZh}
              </span>
              <span className="font-serif text-[22px] leading-none text-ink">
                {daily.pinyin}
              </span>
            </div>
            <p className="type-label text-cinnabar">{daily.elementalPair}</p>
          </div>

          <CelestialMedallion />
        </div>

        <Card surface="paper-2" className="space-y-4 p-5">
          <p className="font-serif text-[20px] leading-snug text-ink">
            {daily.climate}
          </p>

          <div className="grid grid-cols-2 gap-4 border-t border-line pt-3.5">
            <div className="space-y-1">
              <span className="type-label text-ink-3">{t.today.leanInto}</span>
              <p className="text-xs leading-relaxed text-ink">{daily.leanInto}</p>
            </div>
            <div className="space-y-1">
              <span className="type-label text-ink-3">{t.today.holdBack}</span>
              <p className="text-xs leading-relaxed text-ink-2">{daily.holdBack}</p>
            </div>
          </div>
        </Card>

        {nextDue && (
          <Link to={`/journal/${nextDue.id}`} className="block">
            <Card
              surface="paper"
              className="flex items-center justify-between gap-3 border-cinnabar/40 px-4 py-3.5 transition-colors hover:border-cinnabar"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <Tag tone="cinnabar">{t.today.echoDue}</Tag>
                  <span className="text-[11px] text-ink-3">{t.today.checkInReady}</span>
                </div>
                <p className="truncate text-[13px] font-medium text-ink">
                  {nextDue.question}
                </p>
              </div>
              <span className="type-label shrink-0 text-cinnabar">
                {t.today.reflectCta}
              </span>
            </Card>
          </Link>
        )}
      </div>

      <div className="space-y-3 pt-2">
        <Link to="/cast" className="block">
          <Button variant="primary" size="lg">
            {t.today.askOracle}
          </Button>
        </Link>
        {recentEntry ? (
          <div className="flex items-center justify-between text-xs text-ink-2">
            <span className="truncate pr-3">
              {locale === 'zh' ? '最近：' : 'Recent: '}
              {recentEntry.question}
            </span>
            <Link
              to={`/reading/${recentEntry.id}`}
              className="shrink-0 font-medium text-ink hover:underline"
            >
              {locale === 'zh' ? '查看 →' : 'Open →'}
            </Link>
          </div>
        ) : (
          <p className="text-center text-[11px] text-ink-3">{t.today.footerNote}</p>
        )}
      </div>
    </div>
  );
}
