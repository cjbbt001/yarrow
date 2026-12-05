import { describe, expect, it } from 'vitest';
import { migrateAppState } from '../../src/store/useAppStore';

describe('Store persist v1 -> v2 migration', () => {
  it('strips demoMode, simulateSubscribed, journalSeeded, seededValues, and seed-* journal records', () => {
    const v1State = {
      settings: {
        locale: 'zh',
        castMethod: 'yarrow',
        demoMode: true,
        simulateSubscribed: true,
        reducedMotion: 'off',
        onboarded: true,
        focusTopic: 'career',
      },
      journalSeeded: true,
      journal: [
        {
          id: 'seed-echo-due',
          createdAt: '2026-12-01T00:00:00.000Z',
          method: 'coins',
          question: 'Seeded question 1',
          lines: [],
          primaryHexagramId: 3,
          changingLines: [1],
          isDemoSeed: true,
        },
        {
          id: 'cast-1733356800000',
          createdAt: '2026-12-04T00:00:00.000Z',
          method: 'coins',
          question: 'User real question',
          lines: [
            { value: 7 },
            { value: 8 },
            { value: 7 },
            { value: 8 },
            { value: 7 },
            { value: 8 },
          ],
          primaryHexagramId: 63,
          changingLines: [],
        },
        {
          id: 'seed-echo-done',
          createdAt: '2026-11-10T00:00:00.000Z',
          method: 'coins',
          question: 'Seeded question 2',
          lines: [],
          primaryHexagramId: 52,
          changingLines: [],
        },
      ],
      birthProfile: { date: '1995-05-20', gender: 'female' },
      activeCast: {
        question: 'In progress question',
        lines: [{ value: 7 }],
        seededValues: [9, 8, 8, 8, 7, 8],
      },
      tempReadings: {},
    };

    const migrated = migrateAppState(v1State, 0) as Record<string, unknown>;
    const settings = migrated.settings as Record<string, unknown>;
    const journal = migrated.journal as Array<Record<string, unknown>>;
    const activeCast = migrated.activeCast as Record<string, unknown>;

    expect('journalSeeded' in migrated).toBe(false);
    expect('demoMode' in settings).toBe(false);
    expect('simulateSubscribed' in settings).toBe(false);
    expect(settings.locale).toBe('zh');
    expect(settings.castMethod).toBe('yarrow');
    expect(settings.onboarded).toBe(true);
    expect(settings.focusTopic).toBe('career');

    expect(journal).toHaveLength(1);
    expect(journal[0].id).toBe('cast-1733356800000');
    expect(journal[0].question).toBe('User real question');

    expect('seededValues' in activeCast).toBe(false);
    expect(activeCast.question).toBe('In progress question');
    expect(migrated.birthProfile).toEqual({ date: '1995-05-20', gender: 'female' });
  });

  it('returns v2 state untouched', () => {
    const v2State = {
      settings: {
        locale: 'en',
        castMethod: 'coins',
        reducedMotion: 'system',
        onboarded: true,
      },
      journal: [{ id: 'seed-like-custom-not-touched-if-v2' }],
    };

    const result = migrateAppState(v2State, 2);
    expect(result).toBe(v2State);
  });
});
