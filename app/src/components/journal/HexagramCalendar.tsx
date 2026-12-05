import { useMemo, useState } from 'react';
import { useT } from '../../i18n';
import { groupJournalByDate, toLocalDateKey } from '../../store/journalCalendar';
import type { DivinationRecord, YaoValue } from '../../types';
import { Card } from '../ui';

function MiniHexagramMark({ values }: { values: YaoValue[] }) {
  // Render 6 lines top-to-bottom (line 6 at y=0, line 1 at bottom) with crisp integer geometry.
  return (
    <svg width="20" height="17" viewBox="0 0 20 17" fill="none" aria-hidden="true">
      {[5, 4, 3, 2, 1, 0].map((idx, row) => {
        const val = values[idx] ?? 7;
        const y = row * 3;
        const isYang = val === 7 || val === 9;
        const isMoving = val === 6 || val === 9;
        const color = isMoving ? '#AC1F18' : '#141413';
        return isYang ? (
          <rect key={idx} x="1" y={y} width="18" height="2" fill={color} shapeRendering="crispEdges" />
        ) : (
          <g key={idx} fill={color}>
            <rect x="1" y={y} width="7" height="2" shapeRendering="crispEdges" />
            <rect x="12" y={y} width="7" height="2" shapeRendering="crispEdges" />
          </g>
        );
      })}
    </svg>
  );
}

export interface HexagramCalendarProps {
  journal: DivinationRecord[];
  selectedDate: string | null;
  onSelectDate: (dateKey: string | null) => void;
}

export function HexagramCalendar({
  journal,
  selectedDate,
  onSelectDate,
}: HexagramCalendarProps) {
  const { t, locale } = useT();
  const today = useMemo(() => new Date(), []);
  const todayKey = toLocalDateKey(today);

  const [cursor, setCursor] = useState<{ year: number; month: number }>(() => ({
    year: today.getFullYear(),
    month: today.getMonth(),
  }));

  const grouped = useMemo(() => groupJournalByDate(journal), [journal]);

  const monthLabel = useMemo(() => {
    const d = new Date(cursor.year, cursor.month, 1);
    return new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {
      year: 'numeric',
      month: 'long',
    }).format(d);
  }, [cursor.year, cursor.month, locale]);

  const cells = useMemo(() => {
    const firstWeekday = new Date(cursor.year, cursor.month, 1).getDay();
    const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
    const list: Array<{ day: number; key: string } | null> = [];
    for (let i = 0; i < firstWeekday; i += 1) {
      list.push(null);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const m = String(cursor.month + 1).padStart(2, '0');
      const dd = String(day).padStart(2, '0');
      list.push({ day, key: `${cursor.year}-${m}-${dd}` });
    }
    return list;
  }, [cursor.year, cursor.month]);

  const stepMonth = (delta: number) => {
    setCursor((curr) => {
      const nextDate = new Date(curr.year, curr.month + delta, 1);
      return { year: nextDate.getFullYear(), month: nextDate.getMonth() };
    });
  };

  return (
    <Card surface="paper-2" className="space-y-3 p-4">
      <div className="flex items-center justify-between">
        <span className="type-label text-ink-2">{t.journal.calendarLabel}</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label={t.journal.calendarPrevMonth}
            onClick={() => stepMonth(-1)}
            className="flex h-11 w-11 items-center justify-center rounded-card text-sm text-ink-2 transition-colors hover:bg-paper hover:text-ink"
          >
            ←
          </button>
          <span className="min-w-[104px] text-center text-xs font-medium text-ink">
            {monthLabel}
          </span>
          <button
            type="button"
            aria-label={t.journal.calendarNextMonth}
            onClick={() => stepMonth(1)}
            className="flex h-11 w-11 items-center justify-center rounded-card text-sm text-ink-2 transition-colors hover:bg-paper hover:text-ink"
          >
            →
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {t.journal.calendarWeekdays.map((wd, idx) => (
          <span key={idx} className="py-1 text-[10px] font-medium text-ink-3">
            {wd}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell, idx) => {
          if (!cell) {
            return <div key={`empty-${idx}`} className="min-h-[44px]" />;
          }
          const entries = grouped.get(cell.key);
          const latest = entries?.[0];
          const isToday = cell.key === todayKey;
          const isSelected = cell.key === selectedDate;

          if (!latest) {
            return (
              <div
                key={cell.key}
                className={`flex min-h-[44px] flex-col items-center justify-start rounded-card border px-0.5 pt-1 ${
                  isToday ? 'border-cinnabar/40 bg-paper/70' : 'border-transparent'
                }`}
              >
                <span
                  className={`text-[10px] leading-none ${
                    isToday ? 'font-medium text-cinnabar' : 'text-ink-3'
                  }`}
                >
                  {cell.day}
                </span>
              </div>
            );
          }

          return (
            <button
              key={cell.key}
              type="button"
              onClick={() => onSelectDate(isSelected ? null : cell.key)}
              aria-pressed={isSelected}
              aria-label={t.journal.calendarDaySummary(cell.key, entries!.length)}
              className={`relative flex min-h-[44px] flex-col items-center justify-between rounded-card border px-0.5 py-1 transition-colors ${
                isSelected
                  ? 'border-ink bg-paper'
                  : isToday
                  ? 'border-cinnabar/50 bg-paper/90 hover:border-ink'
                  : 'border-line bg-paper/80 hover:border-ink'
              }`}
            >
              <span
                className={`text-[10px] leading-none ${
                  isToday ? 'font-medium text-cinnabar' : 'text-ink-2'
                }`}
              >
                {cell.day}
              </span>
              <MiniHexagramMark values={latest.lines.map((l) => l.value)} />
              {entries!.length > 1 && (
                <span
                  aria-hidden="true"
                  className="absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-cinnabar"
                />
              )}
            </button>
          );
        })}
      </div>
    </Card>
  );
}
