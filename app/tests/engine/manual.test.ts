import { describe, expect, it } from 'vitest';
import { coinsToValue } from '../../src/engine';
import type { CoinFace } from '../../src/types';

describe('Manual three-coin mapping (coinsToValue)', () => {
  const cases: Array<{ coins: [CoinFace, CoinFace, CoinFace]; expected: 6 | 7 | 8 | 9 }> = [
    { coins: ['inscribed', 'inscribed', 'inscribed'], expected: 6 },
    { coins: ['inscribed', 'inscribed', 'reverse'], expected: 7 },
    { coins: ['inscribed', 'reverse', 'inscribed'], expected: 7 },
    { coins: ['reverse', 'inscribed', 'inscribed'], expected: 7 },
    { coins: ['inscribed', 'reverse', 'reverse'], expected: 8 },
    { coins: ['reverse', 'inscribed', 'reverse'], expected: 8 },
    { coins: ['reverse', 'reverse', 'inscribed'], expected: 8 },
    { coins: ['reverse', 'reverse', 'reverse'], expected: 9 },
  ];

  it.each(cases)('maps $coins to $expected', ({ coins, expected }) => {
    expect(coinsToValue(coins)).toBe(expected);
  });
});
