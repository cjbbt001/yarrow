import baseHexagrams from '../data/hexagrams.base.json';
import modernHexagrams from '../data/hexagrams.modern.json';
import trigramsJson from '../data/trigrams.json';
import scenariosJson from '../data/scenarios.json';
import followupsJson from '../data/followups.json';
import type {
  FollowUpScript,
  HexagramBase,
  HexagramModern,
  Scenario,
  Trigram,
} from '../types';

const BASE_LIST = baseHexagrams as HexagramBase[];
const MODERN_LIST = modernHexagrams as HexagramModern[];
const TRIGRAM_LIST = trigramsJson as Trigram[];
const SCENARIO_LIST = scenariosJson as Scenario[];
const FOLLOWUP_LIST = followupsJson as FollowUpScript[];

const BASE_BY_ID = new Map<number, HexagramBase>(BASE_LIST.map((h) => [h.id, h]));
const MODERN_BY_ID = new Map<number, HexagramModern>(MODERN_LIST.map((m) => [m.id, m]));
const TRIGRAM_BY_BIN = new Map<string, Trigram>(TRIGRAM_LIST.map((t) => [t.binary, t]));

export interface FullHexagram {
  base: HexagramBase;
  modern: HexagramModern;
  lowerTrigram: Trigram;
  upperTrigram: Trigram;
}

export function getAllHexagrams(): FullHexagram[] {
  return BASE_LIST.map((base) => ({
    base,
    modern: MODERN_BY_ID.get(base.id)!,
    lowerTrigram: TRIGRAM_BY_BIN.get(base.lowerTrigram)!,
    upperTrigram: TRIGRAM_BY_BIN.get(base.upperTrigram)!,
  }));
}

export function getHexagramById(id: number): FullHexagram | undefined {
  const base = BASE_BY_ID.get(id);
  const modern = MODERN_BY_ID.get(id);
  if (!base || !modern) return undefined;
  return {
    base,
    modern,
    lowerTrigram: TRIGRAM_BY_BIN.get(base.lowerTrigram)!,
    upperTrigram: TRIGRAM_BY_BIN.get(base.upperTrigram)!,
  };
}

export function getTrigrams(): Trigram[] {
  return TRIGRAM_LIST;
}

export function getScenarios(): Scenario[] {
  return SCENARIO_LIST;
}

export function getFollowUpScript(hexagramId: number): FollowUpScript {
  return (
    FOLLOWUP_LIST.find((f) => f.hexagramId === hexagramId) ??
    FOLLOWUP_LIST.find((f) => f.hexagramId === 'generic')!
  );
}
