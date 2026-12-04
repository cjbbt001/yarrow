import { describe, expect, it } from 'vitest';
import {
  BINARY_TO_KING_WEN,
  KING_WEN_TO_BINARY,
  binaryToKingWen,
  buildHexagram,
  castLine,
  seededCast,
  trigramsOf,
} from '../../src/engine';
import type { YaoValue } from '../../src/types';

function createRng(seed = 123456789): () => number {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

describe('King Wen lookup table', () => {
  it('matches reference binaries for 1, 2, 3, and 4', () => {
    expect(binaryToKingWen('111111')).toBe(1);
    expect(binaryToKingWen('000000')).toBe(2);
    expect(binaryToKingWen('100010')).toBe(3);
    expect(binaryToKingWen('010001')).toBe(4);
  });

  it('has 64 unique 6-bit binaries covering 1 through 64', () => {
    const entries = Object.entries(BINARY_TO_KING_WEN);
    expect(entries).toHaveLength(64);

    const uniqueBinaries = new Set(entries.map(([bin]) => bin));
    const uniqueIds = new Set(entries.map(([, id]) => id));
    expect(uniqueBinaries.size).toBe(64);
    expect(uniqueIds.size).toBe(64);

    for (let id = 1; id <= 64; id += 1) {
      expect(uniqueIds.has(id)).toBe(true);
      const bin = KING_WEN_TO_BINARY[id];
      expect(bin).toMatch(/^[01]{6}$/);
      expect(binaryToKingWen(bin)).toBe(id);
    }
  });

  it('satisfies the King Wen pairing symmetry (reverse or bitwise invert if palindrome)', () => {
    const reverse = (s: string) => s.split('').reverse().join('');
    const invert = (s: string) =>
      s
        .split('')
        .map((c) => (c === '1' ? '0' : '1'))
        .join('');

    for (let id = 1; id <= 63; id += 2) {
      const a = KING_WEN_TO_BINARY[id];
      const b = KING_WEN_TO_BINARY[id + 1];
      const rev = reverse(a);
      const expected = rev === a ? invert(a) : rev;
      expect(b).toBe(expected);
    }
  });

  it('splits lower and upper trigrams bottom-to-top', () => {
    expect(trigramsOf('100010')).toEqual({ lower: '100', upper: '010' }); // Zhun: Thunder under Water
    expect(trigramsOf('101110')).toEqual({ lower: '101', upper: '110' }); // Ge: Fire under Lake
  });
});

describe('Demo scenarios with seededCast + buildHexagram', () => {
  it('Script A: [9,8,8,8,7,8] -> 3 Zhun changing line 1 to 8 Bi', () => {
    const lines = seededCast([9, 8, 8, 8, 7, 8]);
    const hex = buildHexagram(lines);
    expect(hex).toEqual({
      primaryId: 3,
      primaryBinary: '100010',
      changingLines: [1],
      relatingId: 8,
      relatingBinary: '000010',
    });
  });

  it('Script B: [7,8,9,7,7,8] -> 49 Ge changing line 3 to 17 Sui', () => {
    const lines = seededCast([7, 8, 9, 7, 7, 8]);
    const hex = buildHexagram(lines);
    expect(hex).toEqual({
      primaryId: 49,
      primaryBinary: '101110',
      changingLines: [3],
      relatingId: 17,
      relatingBinary: '100110',
    });
  });

  it('Script C: [8,8,7,8,8,7] -> 52 Gen (static, no relating hexagram)', () => {
    const lines = seededCast([8, 8, 7, 8, 8, 7]);
    const hex = buildHexagram(lines);
    expect(hex).toEqual({
      primaryId: 52,
      primaryBinary: '001001',
      changingLines: [],
    });
    expect(hex.relatingId).toBeUndefined();
  });
});

describe('Probability distributions over 100,000 trials', () => {
  const TRIALS = 100_000;

  it('coins method matches 1/8, 3/8, 3/8, 1/8 within 1%', () => {
    const rng = createRng(42);
    const counts: Record<YaoValue, number> = { 6: 0, 7: 0, 8: 0, 9: 0 };

    for (let i = 0; i < TRIALS; i += 1) {
      const cast = castLine('coins', rng);
      expect(cast.coins).toHaveLength(3);
      counts[cast.value] += 1;
    }

    expect(Math.abs(counts[6] / TRIALS - 1 / 8)).toBeLessThan(0.01);
    expect(Math.abs(counts[7] / TRIALS - 3 / 8)).toBeLessThan(0.01);
    expect(Math.abs(counts[8] / TRIALS - 3 / 8)).toBeLessThan(0.01);
    expect(Math.abs(counts[9] / TRIALS - 1 / 8)).toBeLessThan(0.01);
  });

  it('yarrow method matches 1/16, 5/16, 7/16, 3/16 within 1%', () => {
    const rng = createRng(99);
    const counts: Record<YaoValue, number> = { 6: 0, 7: 0, 8: 0, 9: 0 };

    for (let i = 0; i < TRIALS; i += 1) {
      const cast = castLine('yarrow', rng);
      counts[cast.value] += 1;
    }

    expect(Math.abs(counts[6] / TRIALS - 1 / 16)).toBeLessThan(0.01);
    expect(Math.abs(counts[7] / TRIALS - 5 / 16)).toBeLessThan(0.01);
    expect(Math.abs(counts[8] / TRIALS - 7 / 16)).toBeLessThan(0.01);
    expect(Math.abs(counts[9] / TRIALS - 3 / 16)).toBeLessThan(0.01);
  });
});
