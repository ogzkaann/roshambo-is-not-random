import { describe, expect, it } from 'vitest';
import {
  blendDistributions,
  createSeededRandom,
  laplaceDistribution,
  selectMostLikely
} from './probability';

describe('probability helpers', () => {
  it('uses Laplace smoothing to prevent zero-probability moves', () => {
    const result = laplaceDistribution({ rock: 9, paper: 0, scissors: 0 });
    expect(result.rock).toBeCloseTo(10 / 12);
    expect(result.paper).toBeCloseTo(1 / 12);
    expect(result.scissors).toBeCloseTo(1 / 12);
    expect(result.rock + result.paper + result.scissors).toBeCloseTo(1);
  });

  it('rejects invalid smoothing and weighting inputs', () => {
    expect(() => laplaceDistribution({ rock: 0, paper: 0, scissors: 0 }, 0)).toThrow();
    expect(() => blendDistributions([])).toThrow();
  });

  it('blends weighted evidence and calculates the most likely confidence source', () => {
    const result = blendDistributions([
      { distribution: { rock: 0.8, paper: 0.1, scissors: 0.1 }, weight: 3 },
      { distribution: { rock: 0.2, paper: 0.6, scissors: 0.2 }, weight: 1 }
    ]);
    expect(result.rock).toBeCloseTo(0.65);
    expect(selectMostLikely(result, () => 0)).toBe('rock');
  });

  it('makes seeded tie-breaking deterministic', () => {
    const first = createSeededRandom(42);
    const second = createSeededRandom(42);
    const uniform = { rock: 1 / 3, paper: 1 / 3, scissors: 1 / 3 };
    expect(Array.from({ length: 6 }, () => selectMostLikely(uniform, first))).toEqual(
      Array.from({ length: 6 }, () => selectMostLikely(uniform, second))
    );
  });
});
