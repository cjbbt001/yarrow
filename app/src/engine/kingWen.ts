export const BINARY_TO_KING_WEN: Record<string, number> = {
  '111111': 1,
  '000000': 2,
  '100010': 3,
  '010001': 4,
  '111010': 5,
  '010111': 6,
  '010000': 7,
  '000010': 8,
  '111011': 9,
  '110111': 10,
  '111000': 11,
  '000111': 12,
  '101111': 13,
  '111101': 14,
  '001000': 15,
  '000100': 16,
  '100110': 17,
  '011001': 18,
  '110000': 19,
  '000011': 20,
  '100101': 21,
  '101001': 22,
  '000001': 23,
  '100000': 24,
  '100111': 25,
  '111001': 26,
  '100001': 27,
  '011110': 28,
  '010010': 29,
  '101101': 30,
  '001110': 31,
  '011100': 32,
  '001111': 33,
  '111100': 34,
  '000101': 35,
  '101000': 36,
  '101011': 37,
  '110101': 38,
  '001010': 39,
  '010100': 40,
  '110001': 41,
  '100011': 42,
  '111110': 43,
  '011111': 44,
  '000110': 45,
  '011000': 46,
  '010110': 47,
  '011010': 48,
  '101110': 49,
  '011101': 50,
  '100100': 51,
  '001001': 52,
  '001011': 53,
  '110100': 54,
  '101100': 55,
  '001101': 56,
  '011011': 57,
  '110110': 58,
  '010011': 59,
  '110010': 60,
  '110011': 61,
  '001100': 62,
  '101010': 63,
  '010101': 64,
};

export const KING_WEN_TO_BINARY: Record<number, string> = {};
for (const [bits, id] of Object.entries(BINARY_TO_KING_WEN)) {
  KING_WEN_TO_BINARY[id] = bits;
}

export function binaryToKingWen(binary: string): number {
  const id = BINARY_TO_KING_WEN[binary];
  if (id === undefined) {
    throw new Error(`Invalid hexagram binary: "${binary}"`);
  }
  return id;
}

export function kingWenToBinary(id: number): string {
  const binary = KING_WEN_TO_BINARY[id];
  if (!binary) {
    throw new Error(`Invalid King Wen hexagram id: ${id}`);
  }
  return binary;
}

export function trigramsOf(binary: string): { lower: string; upper: string } {
  if (!/^[01]{6}$/.test(binary)) {
    throw new Error(`Invalid 6-bit hexagram binary: "${binary}"`);
  }
  return {
    lower: binary.slice(0, 3),
    upper: binary.slice(3, 6),
  };
}
