import { MOVES, type Move, type MoveCounts } from '../game/types';
import type { ProbabilityDistribution, RandomSource } from './types';

export function emptyMoveCounts(): MoveCounts {
  return { rock: 0, paper: 0, scissors: 0 };
}

export function laplaceDistribution(counts: MoveCounts, alpha = 1): ProbabilityDistribution {
  if (alpha <= 0) throw new Error('Smoothing alpha must be greater than zero.');

  const total = counts.rock + counts.paper + counts.scissors + alpha * MOVES.length;

  return {
    rock: (counts.rock + alpha) / total,
    paper: (counts.paper + alpha) / total,
    scissors: (counts.scissors + alpha) / total
  };
}

export function blendDistributions(
  weighted: readonly { distribution: ProbabilityDistribution; weight: number }[]
): ProbabilityDistribution {
  const totalWeight = weighted.reduce((sum, item) => sum + item.weight, 0);
  if (totalWeight <= 0) throw new Error('At least one positive weight is required.');

  return {
    rock:
      weighted.reduce((sum, item) => sum + item.distribution.rock * item.weight, 0) / totalWeight,
    paper:
      weighted.reduce((sum, item) => sum + item.distribution.paper * item.weight, 0) / totalWeight,
    scissors:
      weighted.reduce((sum, item) => sum + item.distribution.scissors * item.weight, 0) /
      totalWeight
  };
}

export function selectMostLikely(
  probabilities: ProbabilityDistribution,
  random: RandomSource
): Move {
  const highest = Math.max(probabilities.rock, probabilities.paper, probabilities.scissors);
  const candidates = MOVES.filter(
    (move) => Math.abs(probabilities[move] - highest) < Number.EPSILON
  );
  const randomIndex = Math.min(Math.floor(random() * candidates.length), candidates.length - 1);
  return candidates[randomIndex] ?? 'rock';
}

export function createSeededRandom(seed: number): RandomSource {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let result = value;
    result = Math.imul(result ^ (result >>> 15), result | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4_294_967_296;
  };
}
