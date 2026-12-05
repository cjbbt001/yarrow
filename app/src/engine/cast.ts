import type { CastMethod, CoinFace, LineCast, YaoValue } from '../types';
import { binaryToKingWen } from './kingWen';

export interface BuiltHexagram {
  primaryId: number;
  primaryBinary: string;
  changingLines: number[];
  relatingId?: number;
  relatingBinary?: string;
}

export function castCoins(rng: () => number = Math.random): LineCast {
  const coins: [CoinFace, CoinFace, CoinFace] = [
    rng() < 0.5 ? 'inscribed' : 'reverse',
    rng() < 0.5 ? 'inscribed' : 'reverse',
    rng() < 0.5 ? 'inscribed' : 'reverse',
  ];

  let sum = 0;
  for (const coin of coins) {
    sum += coin === 'inscribed' ? 2 : 3;
  }

  return {
    value: sum as YaoValue,
    coins,
  };
}

export function coinsToValue(coins: [CoinFace, CoinFace, CoinFace]): YaoValue {
  let sum = 0;
  for (const coin of coins) {
    sum += coin === 'inscribed' ? 2 : 3;
  }
  return sum as YaoValue;
}

/**
 * Classical 49-stalk three-change yarrow stalk method (大衍筮法).
 * Produces probabilities: 6 = 1/16, 7 = 5/16, 8 = 7/16, 9 = 3/16.
 */
export function yarrowLine(rng: () => number = Math.random): LineCast {
  let stalks = 49;

  for (let change = 0; change < 3; change += 1) {
    // On the first change (49 stalks), choosing left in [1, 44] ensures both piles
    // yield valid remainders without degenerate zero-stalk final divisions, preserving
    // the exact 3/4 vs 1/4 first-change and 1/2 vs 1/2 second/third-change weights.
    const maxLeft = stalks === 49 ? 44 : stalks - 4;
    const left = Math.floor(rng() * maxLeft) + 1;
    const right = stalks - left - 1; // 1 stalk held between fingers
    const remLeft = left % 4 === 0 ? 4 : left % 4;
    const remRight = right % 4 === 0 ? 4 : right % 4;
    stalks -= 1 + remLeft + remRight;
  }

  const value = (stalks / 4) as YaoValue;
  return { value };
}

export function castLine(method: CastMethod, rng: () => number = Math.random): LineCast {
  if (method === 'coins') {
    return castCoins(rng);
  }
  if (method === 'yarrow') {
    return yarrowLine(rng);
  }
  throw new Error('Manual casting is not yet supported');
}

export function coinsForValue(value: YaoValue): [CoinFace, CoinFace, CoinFace] {
  switch (value) {
    case 6:
      return ['inscribed', 'inscribed', 'inscribed'];
    case 7:
      return ['inscribed', 'inscribed', 'reverse'];
    case 8:
      return ['inscribed', 'reverse', 'reverse'];
    case 9:
      return ['reverse', 'reverse', 'reverse'];
  }
}

export function seededCast(values: YaoValue[]): LineCast[] {
  if (values.length !== 6) {
    throw new Error(`seededCast requires exactly 6 lines, got ${values.length}`);
  }
  return values.map((value) => ({
    value,
    coins: coinsForValue(value),
  }));
}

export function buildHexagram(lines: Array<LineCast | YaoValue>): BuiltHexagram {
  if (lines.length !== 6) {
    throw new Error(`buildHexagram requires exactly 6 lines, got ${lines.length}`);
  }

  const values: YaoValue[] = lines.map((item) => (typeof item === 'number' ? item : item.value));

  const primaryBits: string[] = [];
  const relatingBits: string[] = [];
  const changingLines: number[] = [];

  values.forEach((val, idx) => {
    const isYang = val === 7 || val === 9;
    primaryBits.push(isYang ? '1' : '0');

    if (val === 6) {
      changingLines.push(idx + 1);
      relatingBits.push('1');
    } else if (val === 9) {
      changingLines.push(idx + 1);
      relatingBits.push('0');
    } else {
      relatingBits.push(isYang ? '1' : '0');
    }
  });

  const primaryBinary = primaryBits.join('');
  const primaryId = binaryToKingWen(primaryBinary);

  if (changingLines.length === 0) {
    return {
      primaryId,
      primaryBinary,
      changingLines,
    };
  }

  const relatingBinary = relatingBits.join('');
  const relatingId = binaryToKingWen(relatingBinary);

  return {
    primaryId,
    primaryBinary,
    changingLines,
    relatingId,
    relatingBinary,
  };
}

export function describeYao(value: YaoValue): {
  label: string;
  isYang: boolean;
  isChanging: boolean;
} {
  switch (value) {
    case 6:
      return { label: 'old yin', isYang: false, isChanging: true };
    case 7:
      return { label: 'young yang', isYang: true, isChanging: false };
    case 8:
      return { label: 'young yin', isYang: false, isChanging: false };
    case 9:
      return { label: 'old yang', isYang: true, isChanging: true };
  }
}
