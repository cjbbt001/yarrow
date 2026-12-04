import { describe, expect, it } from 'vitest';
import baseData from '../../src/data/hexagrams.base.json';
import modernData from '../../src/data/hexagrams.modern.json';
import trigramsData from '../../src/data/trigrams.json';
import scenariosData from '../../src/data/scenarios.json';
import followupsData from '../../src/data/followups.json';
import journalSeedData from '../../src/data/journal.seed.json';
import todayData from '../../src/data/today.json';
import { BINARY_TO_KING_WEN, buildHexagram, seededCast } from '../../src/engine';
import type {
  DivinationRecord,
  FollowUpScript,
  HexagramBase,
  HexagramModern,
  Scenario,
  Trigram,
} from '../../src/types';

const CURATED_IDS = [1, 2, 3, 5, 8, 11, 17, 24, 29, 39, 49, 52];
const BANNED_FATALISTIC = /\b(bad luck|disaster|doomed|cursed|curse|misfortune)\b/i;

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

describe('Data layer integrity (T2 + T5)', () => {
  it('has 64 valid base hexagrams with 384 non-empty Chinese & Legge lines matching King Wen table', () => {
    const hexes = baseData as HexagramBase[];
    expect(hexes).toHaveLength(64);

    let lineCount = 0;
    for (const h of hexes) {
      expect(h.id).toBeGreaterThanOrEqual(1);
      expect(h.id).toBeLessThanOrEqual(64);
      expect(BINARY_TO_KING_WEN[h.binary]).toBe(h.id);
      expect(h.lowerTrigram).toBe(h.binary.slice(0, 3));
      expect(h.upperTrigram).toBe(h.binary.slice(3, 6));
      expect(h.judgment.zh.length).toBeGreaterThan(0);
      expect(h.judgment.legge.length).toBeGreaterThan(0);
      expect(h.image.zh.length).toBeGreaterThan(0);
      expect(h.image.legge.length).toBeGreaterThan(0);
      expect(h.lines).toHaveLength(6);

      for (const l of h.lines) {
        expect(l.zh.trim().length).toBeGreaterThan(0);
        expect(l.legge.trim().length).toBeGreaterThan(0);
        lineCount += 1;
      }
    }
    expect(lineCount).toBe(384);
  });

  it('includes all 8 unique trigrams', () => {
    const trigrams = trigramsData as Trigram[];
    expect(trigrams).toHaveLength(8);
    expect(new Set(trigrams.map((t) => t.binary)).size).toBe(8);
  });

  it('has 64 modern hexagrams, exact 12 curated entries, word limits, and zero fatalistic terms', () => {
    const moderns = modernData as HexagramModern[];
    expect(moderns).toHaveLength(64);

    const curated = moderns.filter((m) => m.curated);
    expect(curated.map((m) => m.id).sort((a, b) => a - b)).toEqual(CURATED_IDS);

    for (const m of moderns) {
      expect(wordCount(m.oneLiner)).toBeLessThanOrEqual(20);
      expect(['Expand', 'Hold', 'Pivot', 'Rest']).toContain(m.energyTag);
      expect(m.oneLiner).not.toMatch(BANNED_FATALISTIC);

      if (m.curated) {
        expect(m.reassurance).toBeTruthy();
        expect(wordCount(m.reassurance!)).toBeLessThanOrEqual(25);
        expect(m.modernSummary).toBeTruthy();
        expect(wordCount(m.modernSummary!)).toBeLessThanOrEqual(80);
        expect(m.actionAdvice).toBeTruthy();
        expect(m.lines).toHaveLength(6);

        expect(m.reassurance!).not.toMatch(BANNED_FATALISTIC);
        expect(m.modernSummary!).not.toMatch(BANNED_FATALISTIC);

        for (const l of m.lines!) {
          expect(wordCount(l.modern)).toBeLessThanOrEqual(40);
          expect(l.modern).not.toMatch(BANNED_FATALISTIC);
        }
      }
    }
  });

  it('verifies all 3 Demo scenario casts match expected hexagrams', () => {
    const scenarios = scenariosData as Scenario[];
    expect(scenarios.length).toBeGreaterThanOrEqual(6);

    const byId = new Map(scenarios.map((s) => [s.id, s]));
    const a = buildHexagram(seededCast(byId.get('grad-ai-freeze')!.demoCast!));
    expect(a.primaryId).toBe(3);
    expect(a.changingLines).toEqual([1]);
    expect(a.relatingId).toBe(8);

    const b = buildHexagram(seededCast(byId.get('leave-job')!.demoCast!));
    expect(b.primaryId).toBe(49);
    expect(b.changingLines).toEqual([3]);
    expect(b.relatingId).toBe(17);

    const c = buildHexagram(seededCast(byId.get('overthinking-night')!.demoCast!));
    expect(c.primaryId).toBe(52);
    expect(c.changingLines).toEqual([]);
    expect(c.relatingId).toBeUndefined();
  });

  it('has valid followups, 3 journal seeds, and all 10 heavenly stems', () => {
    const followups = followupsData as FollowUpScript[];
    expect(followups.map((f) => f.hexagramId)).toEqual([3, 49, 52, 'generic']);
    for (const f of followups) {
      expect(f.turns).toHaveLength(3);
    }

    const seeds = journalSeedData as DivinationRecord[];
    expect(seeds).toHaveLength(3);
    expect(Object.keys(todayData.stems)).toHaveLength(10);
    expect(Object.keys(todayData.branches)).toHaveLength(12);
  });
});
