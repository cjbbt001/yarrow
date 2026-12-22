import { binaryToKingWen } from '../engine/kingWen';

// The casting engine and the poster both order bits from the first line upwards.
export function orderLabel(binary: string) {
  const digits = '一二三四五六七八九';
  const n = binaryToKingWen(binary);
  const tens = Math.floor(n / 10);
  const number =
    (tens > 1 ? digits[tens - 1] : '') + (tens ? '十' : '') + (n % 10 ? digits[(n % 10) - 1] : '');
  return '第' + number + '卦';
}
