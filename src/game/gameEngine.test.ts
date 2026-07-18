import { describe, expect, it } from 'vitest';
import {
  createGame,
  getGameStats,
  getPredictabilityLabel,
  playRound,
  TOTAL_ROUNDS,
  WARM_UP_ROUNDS
} from './gameEngine';
import { createSeededRandom } from '../predictor/probability';

describe('game engine', () => {
  it('commits to a prediction before observing the current move', () => {
    const first = createGame(() => 0);
    const pending = first.pendingPrediction;
    expect(pending).not.toBeNull();

    const rockRound = playRound(first, 'rock', () => 0);
    const scissorsRound = playRound(first, 'scissors', () => 0);

    expect(rockRound.rounds[0]?.prediction).toBe(pending?.move);
    expect(scissorsRound.rounds[0]?.prediction).toBe(pending?.move);
    expect(rockRound.rounds[0]?.computerMove).toBe(scissorsRound.rounds[0]?.computerMove);
    expect(first.predictor.history).toEqual([]);
    expect(rockRound.predictor.history).toEqual(['rock']);
  });

  it('excludes warm-up rounds from measured accuracy', () => {
    const random = () => 0;
    let state = createGame(random);
    for (let round = 0; round < WARM_UP_ROUNDS + 1; round += 1) {
      const predicted = state.pendingPrediction?.move ?? 'rock';
      state = playRound(state, predicted, random);
    }
    const stats = getGameStats(state);
    expect(stats.measurableMoves).toBe(1);
    expect(stats.correctPredictions).toBe(1);
    expect(stats.accuracy).toBe(1);
    expect(stats.currentConfidence).not.toBeNull();
  });

  it('finishes at exactly 20 rounds and ignores extra plays', () => {
    const random = createSeededRandom(7);
    let state = createGame(random);
    for (let round = 0; round < TOTAL_ROUNDS; round += 1) {
      state = playRound(state, 'rock', random);
    }
    expect(state.rounds).toHaveLength(TOTAL_ROUNDS);
    expect(state.pendingPrediction).toBeNull();
    expect(playRound(state, 'paper', random)).toBe(state);

    const stats = getGameStats(state);
    expect(stats.measurableMoves).toBe(TOTAL_ROUNDS - WARM_UP_ROUNDS);
    expect(stats.mostFrequentMove).toBe('rock');
    expect(stats.repeatRate).toBe(1);
    expect(stats.strongestTransition).toMatchObject({ from: 'rock', to: 'rock' });
  });

  it.each([
    [0, 5, 'Not enough data'],
    [2, 6, 'Hard to read'],
    [3, 6, 'Some patterns detected'],
    [4, 6, 'Predictable'],
    [5, 6, 'Very predictable']
  ] as const)('labels %i correct of %i as %s', (correct, measured, label) => {
    expect(getPredictabilityLabel(correct, measured)).toBe(label);
  });
});
