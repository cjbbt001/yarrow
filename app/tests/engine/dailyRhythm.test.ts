import { describe, expect, it } from 'vitest';
import { getDailyHexagram, getMoonPhase } from '../../src/engine/dailyRhythm';

/** Noon UTC keeps the local calendar day unambiguous in every timezone. */
function utcNoon(y: number, m: number, d: number): Date {
  return new Date(Date.UTC(y, m - 1, d, 12));
}

describe('daily rhythm', () => {
  it('derives the daily hexagram deterministically from the 60-day cycle', () => {
    // 2026-12-05 has cycle index 49, hence hexagram 50 (Ding / The Cauldron).
    expect(getDailyHexagram(utcNoon(2026, 12, 5)).base.id).toBe(50);
    expect(getDailyHexagram(utcNoon(2026, 12, 6)).base.id).toBe(51);
    expect(getDailyHexagram(utcNoon(2026, 12, 5)).base.id).toBe(50);
  });

  it('computes the moon phase from the date', () => {
    const dec5 = getMoonPhase(utcNoon(2026, 12, 5));
    expect(dec5.phaseKey).toBe('waningCrescent');
    expect(dec5.illumination).toBeGreaterThan(0.15);
    expect(dec5.illumination).toBeLessThan(0.27);

    const fullMoon = getMoonPhase(utcNoon(2026, 11, 24));
    expect(fullMoon.phaseKey).toBe('fullMoon');
    expect(fullMoon.illumination).toBeGreaterThan(0.95);

    const newMoon = getMoonPhase(utcNoon(2026, 12, 9));
    expect(newMoon.phaseKey).toBe('newMoon');
    expect(newMoon.illumination).toBeLessThan(0.05);
  });
});
