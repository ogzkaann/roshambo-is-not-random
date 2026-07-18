import { MOVES, type Move, type MoveCounts } from '../game/types';
import {
  blendDistributions,
  emptyMoveCounts,
  laplaceDistribution,
  selectMostLikely
} from './probability';
import type {
  Prediction,
  PredictorState,
  RandomSource,
  TransitionCounts,
  TransitionPattern
} from './types';

const RECENT_WINDOW = 6;

function emptyTransitions(): TransitionCounts {
  return {
    rock: emptyMoveCounts(),
    paper: emptyMoveCounts(),
    scissors: emptyMoveCounts()
  };
}

function countMoves(moves: readonly Move[]): MoveCounts {
  const counts = emptyMoveCounts();
  for (const move of moves) counts[move] += 1;
  return counts;
}

function totalCounts(counts: MoveCounts): number {
  return counts.rock + counts.paper + counts.scissors;
}

export function createPredictorState(): PredictorState {
  return {
    history: [],
    totals: emptyMoveCounts(),
    transitions: emptyTransitions()
  };
}

/**
 * Predicts only from previously observed moves. Overall habits, the last six
 * moves, and (when supported by evidence) the transition after the last move
 * are blended. Laplace smoothing keeps every move possible.
 */
export function predictNextMove(state: PredictorState, random: RandomSource): Prediction {
  const overall = laplaceDistribution(state.totals);
  const recent = laplaceDistribution(countMoves(state.history.slice(-RECENT_WINDOW)));
  const previousMove = state.history.at(-1);
  const transitionCounts = previousMove ? state.transitions[previousMove] : null;
  const transitionSamples = transitionCounts ? totalCounts(transitionCounts) : 0;

  const probabilities =
    transitionCounts && transitionSamples >= 2
      ? blendDistributions([
          { distribution: overall, weight: 0.3 },
          { distribution: recent, weight: 0.2 },
          { distribution: laplaceDistribution(transitionCounts), weight: 0.5 }
        ])
      : blendDistributions([
          { distribution: overall, weight: 0.55 },
          { distribution: recent, weight: 0.45 }
        ]);

  const move = selectMostLikely(probabilities, random);
  return {
    move,
    confidence: probabilities[move],
    probabilities,
    evidence:
      state.history.length === 0 ? 'uniform' : transitionSamples >= 2 ? 'transition' : 'frequency'
  };
}

export function observeMove(state: PredictorState, move: Move): PredictorState {
  const previousMove = state.history.at(-1);
  const totals = { ...state.totals, [move]: state.totals[move] + 1 };
  const transitions: TransitionCounts = {
    rock: { ...state.transitions.rock },
    paper: { ...state.transitions.paper },
    scissors: { ...state.transitions.scissors }
  };

  if (previousMove) {
    transitions[previousMove][move] += 1;
  }

  return {
    history: [...state.history, move],
    totals,
    transitions
  };
}

export function getStrongestTransition(state: PredictorState): TransitionPattern | null {
  let strongest: TransitionPattern | null = null;

  for (const from of MOVES) {
    const counts = state.transitions[from];
    const sampleSize = totalCounts(counts);
    if (sampleSize < 2) continue;

    for (const to of MOVES) {
      const occurrences = counts[to];
      const candidate = { from, to, occurrences, sampleSize, rate: occurrences / sampleSize };
      if (
        strongest === null ||
        candidate.rate > strongest.rate ||
        (candidate.rate === strongest.rate && candidate.sampleSize > strongest.sampleSize)
      ) {
        strongest = candidate;
      }
    }
  }

  return strongest;
}
