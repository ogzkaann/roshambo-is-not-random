import type { Move, MoveCounts } from '../game/types';

export type ProbabilityDistribution = Record<Move, number>;

export type TransitionCounts = Record<Move, MoveCounts>;

export type PredictorState = {
  history: readonly Move[];
  totals: MoveCounts;
  transitions: TransitionCounts;
};

export type Prediction = {
  move: Move;
  confidence: number;
  probabilities: ProbabilityDistribution;
  evidence: 'uniform' | 'frequency' | 'transition';
};

export type RandomSource = () => number;

export type TransitionPattern = {
  from: Move;
  to: Move;
  occurrences: number;
  sampleSize: number;
  rate: number;
};
