import { getHexagramById, type FullHexagram } from './dataLookup';
import { getDailyCycleIndex } from './dailyGanzhi';

/**
 * Daily rhythm: the hexagram and moon phase for a given day.
 *
 * Both are pure functions of the date — no fetch, no storage, no component
 * state — so the Today page sections that read them can never silently fail
 * to render. The daily hexagram shares the 60-day cycle index that drives
 * the daily ganzhi, so the whole Today page runs on one deterministic day
 * seed (e.g. 2026-12-05 has cycle index 49, hence hexagram 50).
 */
export function getDailyHexagram(date = new Date()): FullHexagram {
  const number = (getDailyCycleIndex(date) % 64) + 1;
  return getHexagramById(number) ?? getHexagramById(1)!;
}

export const MOON_PHASE_KEYS = [
  'newMoon',
  'waxingCrescent',
  'firstQuarter',
  'waxingGibbous',
  'fullMoon',
  'waningGibbous',
  'lastQuarter',
  'waningCrescent',
] as const;

export type MoonPhaseKey = (typeof MOON_PHASE_KEYS)[number];

export interface MoonPhase {
  /** Days since the last new moon. */
  ageDays: number;
  /** Fraction of the moon's face illuminated, 0-1. */
  illumination: number;
  phaseIndex: number;
  phaseKey: MoonPhaseKey;
}

const SYNODIC_MONTH_DAYS = 29.530588853;
const NEW_MOON_EPOCH_MS = Date.UTC(2000, 0, 6, 18, 14);

/** Astronomical moon phase from the date, via the synodic month counted from the 2000-01-06 new moon. */
export function getMoonPhase(date = new Date()): MoonPhase {
  const ageDays =
    (((date.getTime() - NEW_MOON_EPOCH_MS) / 86_400_000) % SYNODIC_MONTH_DAYS +
      SYNODIC_MONTH_DAYS) %
    SYNODIC_MONTH_DAYS;
  const illumination =
    (1 - Math.cos((2 * Math.PI * ageDays) / SYNODIC_MONTH_DAYS)) / 2;
  const phaseIndex =
    Math.floor(((ageDays / SYNODIC_MONTH_DAYS) * 8 + 0.5) % 8) % 8;
  return {
    ageDays,
    illumination,
    phaseIndex,
    phaseKey: MOON_PHASE_KEYS[phaseIndex],
  };
}
