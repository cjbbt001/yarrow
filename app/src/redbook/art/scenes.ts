import type { Scene } from './brush';
import { sky } from './sky';
import { earth } from './earth';
import { marsh } from './marsh';
import { mist } from './mist';

// Numbered by King Wen order. A change in the moving lines or the visibility
// of the question must never select a different picture for the same cast.
export const scenes: Record<number, Scene> = {
  1: (b) => b.cranes(),
  2: (b) => b.reeds(),
  29: (b) => b.koi(),
  30: (b) => b.maple(),
  51: (b) => b.plum(),
  52: (b) => b.pine(),
  57: (b) => b.bamboo(),
  58: (b) => b.lotus(),
  ...sky,
  ...earth,
  ...marsh,
  ...mist,
};
