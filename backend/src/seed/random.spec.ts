import { createRandom } from './random';

function sample<T>(count: number, draw: () => T): T[] {
  return Array.from({ length: count }, draw);
}

describe('createRandom', () => {
  it('produces the same sequence for the same seed', () => {
    const first = createRandom(42);
    const second = createRandom(42);

    expect(sample(20, () => first.next())).toEqual(
      sample(20, () => second.next()),
    );
  });

  it('produces different sequences for different seeds', () => {
    const first = createRandom(1);
    const second = createRandom(2);

    expect(sample(20, () => first.next())).not.toEqual(
      sample(20, () => second.next()),
    );
  });

  it('next() returns numbers in [0, 1)', () => {
    const random = createRandom(7);

    for (const value of sample(1_000, () => random.next())) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it('int(min, max) returns integers within the inclusive range and reaches both ends', () => {
    const random = createRandom(7);
    const values = sample(1_000, () => random.int(3, 6));

    for (const value of values) {
      expect(Number.isInteger(value)).toBe(true);
      expect(value).toBeGreaterThanOrEqual(3);
      expect(value).toBeLessThanOrEqual(6);
    }
    expect(new Set(values)).toEqual(new Set([3, 4, 5, 6]));
  });

  it('pick() returns only items from the list', () => {
    const random = createRandom(7);
    const items = ['a', 'b', 'c'] as const;
    const values = sample(300, () => random.pick(items));

    expect(new Set(values)).toEqual(new Set(items));
  });

  it('pick() throws on an empty list', () => {
    expect(() => createRandom(7).pick([])).toThrow();
  });

  it('weightedPick() never returns zero-weight items and favours heavier ones', () => {
    const random = createRandom(7);
    const items = [
      { value: 'heavy', weight: 9 },
      { value: 'light', weight: 1 },
      { value: 'never', weight: 0 },
    ];
    const values = sample(2_000, () => random.weightedPick(items).value);
    const heavy = values.filter((value) => value === 'heavy').length;

    expect(values).not.toContain('never');
    expect(values).toContain('light');
    expect(heavy / values.length).toBeGreaterThan(0.8);
  });

  it('uuid() returns deterministic, unique RFC 4122 v4-formatted ids', () => {
    const first = createRandom(7);
    const second = createRandom(7);
    const ids = sample(500, () => first.uuid());
    const again = sample(500, () => second.uuid());

    for (const id of ids) {
      expect(id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
      );
    }
    expect(new Set(ids).size).toBe(ids.length);
    expect(again).toEqual(ids);
  });
});
