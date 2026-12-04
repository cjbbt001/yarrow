import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import journalSeed from '../data/journal.seed.json';
import type {
  BirthProfile,
  DivinationRecord,
  LineCast,
  Scenario,
  Settings,
  YaoValue,
} from '../types';

export const DEFAULT_SETTINGS: Settings = {
  locale: 'en',
  castMethod: 'coins',
  demoMode: true,
  simulateSubscribed: false,
  reducedMotion: 'system',
  onboarded: false,
};

export interface ActiveCastSession {
  question: string;
  category?: Scenario['category'];
  scenarioId?: string;
  lines: LineCast[];
  seededValues?: YaoValue[];
}

export function resolveEchoStatus(
  echo: DivinationRecord['echo'],
  nowMs = Date.now(),
): 'pending' | 'due' | 'done' | undefined {
  if (!echo) return undefined;
  if (echo.status === 'done' || (echo.decision && echo.outcome)) return 'done';
  const remindMs = new Date(echo.remindAt).getTime();
  if (!Number.isNaN(remindMs) && nowMs >= remindMs) return 'due';
  return 'pending';
}

export function getDueEchoRecords(
  journal: DivinationRecord[],
  nowMs = Date.now(),
): DivinationRecord[] {
  return journal.filter((r) => resolveEchoStatus(r.echo, nowMs) === 'due');
}

function hydrateSeedRecords(nowMs = Date.now()): DivinationRecord[] {
  const day = 86_400_000;
  const replaceTokens = (val: string) =>
    val
      .replace('__DAYS_AGO_32__', new Date(nowMs - 32 * day).toISOString())
      .replace('__DAYS_AGO_25__', new Date(nowMs - 25 * day).toISOString())
      .replace('__DAYS_AGO_9__', new Date(nowMs - 9 * day).toISOString())
      .replace('__DAYS_AGO_3__', new Date(nowMs - 3 * day).toISOString())
      .replace('__DAYS_AGO_2__', new Date(nowMs - 2 * day).toISOString())
      .replace('__DAYS_AHEAD_4__', new Date(nowMs + 4 * day).toISOString());

  return (journalSeed as DivinationRecord[]).map((item) => ({
    ...item,
    createdAt: replaceTokens(item.createdAt),
    echo: item.echo
      ? {
          ...item.echo,
          remindAt: replaceTokens(item.echo.remindAt),
        }
      : undefined,
  }));
}

export interface AppState {
  settings: Settings;
  journal: DivinationRecord[];
  journalSeeded: boolean;
  birthProfile: BirthProfile | null;
  activeCast: ActiveCastSession | null;
  tempReadings: Record<string, DivinationRecord>;
  updateSettings: (partial: Partial<Settings>) => void;
  addRecord: (record: DivinationRecord) => void;
  updateRecord: (id: string, partial: Partial<DivinationRecord>) => void;
  seedJournalIfNeeded: () => void;
  saveToJournal: (record: DivinationRecord, echoDays?: 7 | 30) => void;
  saveEchoReflection: (id: string, decision: string, outcome: string) => void;
  setBirthProfile: (profile: BirthProfile | null) => void;
  startCast: (payload: Omit<ActiveCastSession, 'lines'>) => void;
  pushCastLine: (line: LineCast) => void;
  clearActiveCast: () => void;
  putTempReading: (record: DivinationRecord) => void;
  resetAll: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      settings: { ...DEFAULT_SETTINGS },
      journal: [],
      journalSeeded: false,
      birthProfile: null,
      activeCast: null,
      tempReadings: {},

      updateSettings: (partial) =>
        set((state) => ({
          settings: { ...state.settings, ...partial },
        })),

      addRecord: (record) =>
        set((state) => ({
          journal: [record, ...state.journal.filter((r) => r.id !== record.id)],
        })),

      updateRecord: (id, partial) =>
        set((state) => ({
          journal: state.journal.map((r) => (r.id === id ? { ...r, ...partial } : r)),
        })),

      seedJournalIfNeeded: () => {
        const { journalSeeded, journal } = get();
        if (journalSeeded) return;
        const seeded = hydrateSeedRecords();
        set({
          journalSeeded: true,
          journal: journal.length > 0 ? journal : seeded,
        });
      },

      saveToJournal: (record, echoDays) =>
        set((state) => {
          const existing = state.journal.find((r) => r.id === record.id);
          const nextEcho = echoDays
            ? {
                remindAt: new Date(Date.now() + echoDays * 86_400_000).toISOString(),
                status: 'pending' as const,
              }
            : record.echo ?? existing?.echo;

          const saved: DivinationRecord = {
            ...record,
            echo: nextEcho,
          };

          return {
            journalSeeded: true,
            journal: [saved, ...state.journal.filter((r) => r.id !== saved.id)],
            tempReadings: {
              ...state.tempReadings,
              [saved.id]: saved,
            },
          };
        }),

      saveEchoReflection: (id, decision, outcome) =>
        set((state) => ({
          journal: state.journal.map((r) =>
            r.id === id
              ? {
                  ...r,
                  echo: {
                    remindAt: r.echo?.remindAt ?? new Date().toISOString(),
                    status: 'done',
                    decision: decision.trim(),
                    outcome: outcome.trim(),
                  },
                }
              : r,
          ),
        })),

      setBirthProfile: (profile) => set({ birthProfile: profile }),

      startCast: (payload) =>
        set({
          activeCast: {
            ...payload,
            lines: [],
          },
        }),

      pushCastLine: (line) =>
        set((state) => {
          if (!state.activeCast || state.activeCast.lines.length >= 6) {
            return state;
          }
          return {
            activeCast: {
              ...state.activeCast,
              lines: [...state.activeCast.lines, line],
            },
          };
        }),

      clearActiveCast: () => set({ activeCast: null }),

      putTempReading: (record) =>
        set((state) => ({
          tempReadings: {
            ...state.tempReadings,
            [record.id]: record,
          },
        })),

      resetAll: () =>
        set({
          settings: { ...DEFAULT_SETTINGS },
          journal: [],
          journalSeeded: false,
          birthProfile: null,
          activeCast: null,
          tempReadings: {},
        }),
    }),
    {
      name: 'yarrow-store',
    },
  ),
);

export function useEffectiveReducedMotion(): boolean {
  const mode = useAppStore((s) => s.settings.reducedMotion);
  const [systemPrefers, setSystemPrefers] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setSystemPrefers(mq.matches);
    setSystemPrefers(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  if (mode === 'on') return true;
  if (mode === 'off') return false;
  return systemPrefers;
}

export function useLocale() {
  const locale = useAppStore((s) => s.settings.locale ?? 'en');
  const updateSettings = useAppStore((s) => s.updateSettings);
  return {
    locale,
    isZh: locale === 'zh',
    setLocale: (next: Settings['locale']) => updateSettings({ locale: next }),
    toggleLocale: () => updateSettings({ locale: locale === 'en' ? 'zh' : 'en' }),
  };
}
