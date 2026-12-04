import { describe, expect, it } from 'vitest';
import {
  FOLLOWUPS_ZH,
  HEXAGRAMS_ZH,
  SCENARIOS_ZH,
  STEMS_ZH,
} from '../src/i18n/contentZh';
import scenariosData from '../src/data/scenarios.json';
import todayData from '../src/data/today.json';

const CURATED_IDS = [1, 2, 3, 5, 8, 11, 17, 24, 29, 39, 49, 52];

describe('Bilingual Chinese (zh) translations', () => {
  it('covers all 64 hexagrams and complete curated fields for the 12 core hexagrams', () => {
    for (let id = 1; id <= 64; id += 1) {
      const entry = HEXAGRAMS_ZH[id];
      expect(entry).toBeDefined();
      expect(entry.modernTitle.length).toBeGreaterThan(0);
      expect(entry.oneLiner.length).toBeGreaterThan(0);
    }

    for (const id of CURATED_IDS) {
      const entry = HEXAGRAMS_ZH[id];
      expect(entry.reassurance).toBeTruthy();
      expect(entry.modernSummary).toBeTruthy();
      expect(entry.actionAdvice).toBeTruthy();
      expect(Object.keys(entry.lines ?? {})).toHaveLength(6);
    }
  });

  it('covers all scenarios, follow-up scripts, and 10 heavenly stems', () => {
    for (const s of scenariosData) {
      expect(SCENARIOS_ZH[s.id]?.label).toBeTruthy();
      expect(SCENARIOS_ZH[s.id]?.question).toBeTruthy();
    }
    expect(Object.keys(FOLLOWUPS_ZH)).toEqual(['3', '49', '52', 'generic']);
    for (const stem of Object.keys(todayData.stems)) {
      expect(STEMS_ZH[stem]?.climate).toBeTruthy();
      expect(STEMS_ZH[stem]?.dayMasterArchetype).toBeTruthy();
    }
  });
});
