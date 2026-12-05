import { describe, expect, it } from 'vitest';
import {
  mergeJournalRecords,
  parseJournalImport,
  serializeJournalExport,
} from '../../src/store/journalTransfer';
import type { DivinationRecord } from '../../src/types';

const SAMPLE_RECORD: DivinationRecord = {
  id: 'cast-100',
  createdAt: '2026-12-01T10:00:00.000Z',
  method: 'coins',
  category: 'career',
  question: 'Should I take the new team lead role?',
  lines: [
    { value: 7, coins: ['inscribed', 'inscribed', 'reverse'] },
    { value: 8, coins: ['inscribed', 'reverse', 'reverse'] },
    { value: 9, coins: ['reverse', 'reverse', 'reverse'] },
    { value: 7, coins: ['inscribed', 'inscribed', 'reverse'] },
    { value: 7, coins: ['inscribed', 'inscribed', 'reverse'] },
    { value: 8, coins: ['inscribed', 'reverse', 'reverse'] },
  ],
  primaryHexagramId: 49,
  changingLines: [3],
  relatingHexagramId: 17,
};

describe('Journal export & import schema + merge', () => {
  it('serializes and parses a valid journal backup round-trip', () => {
    const json = serializeJournalExport([SAMPLE_RECORD], new Date('2026-12-05T00:00:00.000Z'));
    const parsed = parseJournalImport(json);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.records).toHaveLength(1);
      expect(parsed.records[0]).toEqual(SAMPLE_RECORD);
    }
  });

  it('rejects malformed JSON and invalid schemas', () => {
    expect(parseJournalImport('{not json')).toEqual({ ok: false, error: 'invalid_json' });
    expect(parseJournalImport(JSON.stringify({ app: 'other', schemaVersion: 1, journal: [] }))).toEqual({
      ok: false,
      error: 'invalid_schema',
    });
    expect(
      parseJournalImport(
        JSON.stringify({
          app: 'yarrow',
          schemaVersion: 1,
          journal: [{ ...SAMPLE_RECORD, primaryHexagramId: 99 }],
        }),
      ),
    ).toEqual({ ok: false, error: 'invalid_schema' });
    expect(
      parseJournalImport(
        JSON.stringify({
          app: 'yarrow',
          schemaVersion: 1,
          journal: [{ ...SAMPLE_RECORD, lines: [{ value: 7 }] }],
        }),
      ),
    ).toEqual({ ok: false, error: 'invalid_schema' });
  });

  it('merges records keeping newer updatedAt/createdAt on id collision and adding new ids', () => {
    const existingNewer: DivinationRecord = {
      ...SAMPLE_RECORD,
      id: 'cast-keep-existing',
      createdAt: '2026-12-02T10:00:00.000Z',
      updatedAt: '2026-12-05T12:00:00.000Z',
      echo: {
        remindAt: '2026-12-09T10:00:00.000Z',
        status: 'done',
        decision: 'Accepted after clear scope check',
        outcome: 'Smooth first week',
      },
    };
    const existingOlder: DivinationRecord = {
      ...SAMPLE_RECORD,
      id: 'cast-replace-with-incoming',
      createdAt: '2026-12-03T10:00:00.000Z',
    };

    const incomingOlder: DivinationRecord = {
      ...existingNewer,
      updatedAt: '2026-12-03T00:00:00.000Z',
      echo: undefined,
    };
    const incomingNewer: DivinationRecord = {
      ...existingOlder,
      updatedAt: '2026-12-05T08:00:00.000Z',
      echo: {
        remindAt: '2026-12-10T10:00:00.000Z',
        status: 'done',
        decision: 'Updated decision',
        outcome: 'Updated outcome',
      },
    };
    const incomingBrandNew: DivinationRecord = {
      ...SAMPLE_RECORD,
      id: 'cast-brand-new',
      method: 'manual',
      createdAt: '2026-12-04T10:00:00.000Z',
    };

    const res = mergeJournalRecords(
      [existingNewer, existingOlder],
      [incomingOlder, incomingNewer, incomingBrandNew],
    );

    expect(res.added).toBe(1);
    expect(res.updated).toBe(1);
    expect(res.kept).toBe(1);
    expect(res.merged.map((r) => r.id)).toEqual([
      'cast-brand-new',
      'cast-replace-with-incoming',
      'cast-keep-existing',
    ]);
    expect(res.merged.find((r) => r.id === 'cast-keep-existing')?.echo?.decision).toBe(
      'Accepted after clear scope check',
    );
    expect(res.merged.find((r) => r.id === 'cast-replace-with-incoming')?.echo?.decision).toBe(
      'Updated decision',
    );
  });
});
