import { describe, expect, it } from 'vitest';
import {
  createPredictorState,
  getStrongestTransition,
  observeMove,
  predictNextMove
} from './predictor';
import type { Move } from '../game/types';

function observeSequence(sequence: readonly Move[]) {
  return sequence.reduce(observeMove, createPredictorState());
}

describe('adaptive predictor', () => {
  it('starts with an honest uniform prediction', () => {
    const prediction = predictNextMove(createPredictorState(), () => 0);
    expect(prediction.evidence).toBe('uniform');
    expect(prediction.confidence).toBeCloseTo(1 / 3);
  });

  it('learns a strong overall and recent frequency', () => {
    const state = observeSequence(['rock', 'rock', 'rock', 'paper', 'rock', 'rock', 'rock']);
    const prediction = predictNextMove(state, () => 0);
    expect(prediction.move).toBe('rock');
    expect(prediction.confidence).toBeGreaterThan(0.6);
    expect(prediction.evidence).toBe('transition');
  });

  it('learns what follows the previous move', () => {
    const state = observeSequence(['rock', 'paper', 'rock', 'paper', 'rock']);
    const prediction = predictNextMove(state, () => 0);
    expect(prediction.move).toBe('paper');
    expect(prediction.evidence).toBe('transition');
    expect(getStrongestTransition(state)).toMatchObject({
      from: 'rock',
      to: 'paper',
      occurrences: 2,
      sampleSize: 2,
      rate: 1
    });
  });

  it('does not mutate the model it observes', () => {
    const original = createPredictorState();
    const updated = observeMove(original, 'scissors');
    expect(original.history).toEqual([]);
    expect(updated.history).toEqual(['scissors']);
    expect(getStrongestTransition(updated)).toBeNull();
  });
});
