import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { mergeJournalRecords } from './journalTransfer';
import type {
  BirthProfile,
  DivinationRecord,
  LineCast,
  Scenario,
  Settings,
} from '../types';

export const DEFAULT_SETTINGS: Settings = {
  locale: 'en',
  castMethod: 'coins',
  reducedMotion: 'system',
  onboarded: false,
};

export interface ActiveCastSession {
  question: string;
  category?: Scenario['category'];
  scenarioId?: string;
  lines: LineCast[];
}

export function migrateAppState(persistedState: unknown, version: number): unknown {
  if (!persistedState || typeof persistedState !== 'object') {
    return persistedState;
  }
  if (version >= 2) {
    return persistedState;
  }

  const raw = persistedState as Record<string, unknown>;
  const rawSettings =
    raw.settings && typeof raw.settings === 'object'
      ? { ...(raw.settings as Record<string, unknown>) }
      : {};
  delete rawSettings.demoMode;
  delete rawSettings.simulateSubscribed;

  const rawJournal = Array.isArray(raw.journal) ? raw.journal : [];
  const cleanedJournal = rawJournal.filter((entry) => {
    if (!entry || typeof entry !== 'object') return false;
    const item = entry as Record<string, unknown>;
    if (item.isDemoSeed === true) return false;
    if (typeof item.id === 'string' && item.id.startsWith('seed-')) return false;
    return true;
  });

  let cleanedActiveCast = raw.activeCast;
  if (cleanedActiveCast && typeof cleanedActiveCast === 'object') {
    const castCopy = { ...(cleanedActiveCast as Record<string, unknown>) };
    delete castCopy.seededValues;
    cleanedActiveCast = castCopy;
  }

  const nextState: Record<string, unknown> = {
    ...raw,
    settings: {
      ...DEFAULT_SETTINGS,
      ...rawSettings,
    },
    journal: cleanedJournal,
    activeCast: cleanedActiveCast,
  };
  delete nextState.journalSeeded;

  return nextState;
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

export interface AppState {
  settings: Settings;
  journal: DivinationRecord[];
  birthProfile: BirthProfile | null;
  activeCast: ActiveCastSession | null;
  tempReadings: Record<string, DivinationRecord>;
  updateSettings: (partial: Partial<Settings>) => void;
  addRecord: (record: DivinationRecord) => void;
  updateRecord: (id: string, partial: Partial<DivinationRecord>) => void;
  saveToJournal: (record: DivinationRecord, echoDays?: 7 | 30) => void;
  saveEchoReflection: (id: string, decision: string, outcome: string) => void;
  importJournalRecords: (
    incoming: DivinationRecord[],
  ) => { added: number; updated: number; kept: number };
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
          journal: state.journal.map((r) =>
            r.id === id
              ? { ...r, ...partial, updatedAt: new Date().toISOString() }
              : r,
          ),
        })),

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
                  updatedAt: new Date().toISOString(),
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

      importJournalRecords: (incoming) => {
        const result = mergeJournalRecords(get().journal, incoming);
        set({ journal: result.merged });
        return {
          added: result.added,
          updated: result.updated,
          kept: result.kept,
        };
      },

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
          birthProfile: null,
          activeCast: null,
          tempReadings: {},
        }),
    }),
    {
      name: 'yarrow-store',
      version: 2,
      migrate: (persistedState, version) =>
        migrateAppState(persistedState, version) as AppState,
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
