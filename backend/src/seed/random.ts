export interface Weighted {
  weight: number;
}

export interface Random {
  /** Uniform float in [0, 1). */
  next(): number;
  /** Uniform integer in [min, max], inclusive. */
  int(min: number, max: number): number;
  pick<T>(items: readonly T[]): T;
  weightedPick<T extends Weighted>(items: readonly T[]): T;
  uuid(): string;
}

/** Deterministic PRNG (mulberry32): same seed, same sequence. Not for cryptography. */
export function createRandom(seed: number): Random {
  let state = seed >>> 0;

  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };

  const int = (min: number, max: number): number =>
    min + Math.floor(next() * (max - min + 1));

  const pick = <T>(items: readonly T[]): T => {
    if (items.length === 0) {
      throw new Error('Cannot pick from an empty list');
    }
    return items[int(0, items.length - 1)];
  };

  const weightedPick = <T extends Weighted>(items: readonly T[]): T => {
    const total = items.reduce((sum, item) => sum + item.weight, 0);
    if (total <= 0) {
      throw new Error('Cannot pick from items without positive weight');
    }
    let remaining = next() * total;
    for (const item of items) {
      remaining -= item.weight;
      if (item.weight > 0 && remaining < 0) {
        return item;
      }
    }
    return items.findLast((item) => item.weight > 0) as T;
  };

  const uuid = (): string => {
    const hex = Array.from({ length: 32 }, () => int(0, 15).toString(16));
    hex[12] = '4';
    hex[16] = (8 + int(0, 3)).toString(16);
    const s = hex.join('');
    return `${s.slice(0, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}-${s.slice(16, 20)}-${s.slice(20)}`;
  };

  return { next, int, pick, weightedPick, uuid };
}
