import { describe, expect, it } from 'vitest';
import {
  groupJournalByDate,
  toLocalDateKey,
} from '../../src/store/journalCalendar';
import type { DivinationRecord } from '../../src/types';

function makeRecord(id: string, iso: string): DivinationRecord {
  return {
    id,
    createdAt: iso,
    method: 'coins',
    question: `Question ${id}`,
    lines: [
      { value: 7 },
      { value: 8 },
      { value: 7 },
      { value: 8 },
      { value: 9 },
      { value: 7 },
    ],
    primaryHexagramId: 1,
    changingLines: [5],
    relatingHexagramId: 14,
  };
}

describe('Journal calendar grouping helpers', () => {
  it('formats YYYY-MM-DD in local time and groups journal records by day newest-first', () => {
    const r1 = makeRecord('1', '2026-12-05T02:00:00Z');
    const r2 = makeRecord('2', '2026-12-05T06:00:00Z');
    const r3 = makeRecord('3', '2026-12-02T10:00:00Z');
    const grouped = groupJournalByDate([r1, r2, r3]);

    const key5 = toLocalDateKey(new Date('2026-12-05T02:00:00Z'));
    const key2 = toLocalDateKey(new Date('2026-12-02T10:00:00Z'));

    expect(grouped.get(key5)?.map((r) => r.id)).toEqual(['2', '1']);
    expect(grouped.get(key2)?.map((r) => r.id)).toEqual(['3']);
  });
});
