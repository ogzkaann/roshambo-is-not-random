import { getRoundWinner, moveThatBeats } from './rules';
import { MOVES, type Move, type RoundRecord } from './types';
import {
  createPredictorState,
  getStrongestTransition,
  observeMove,
  predictNextMove
} from '../predictor/predictor';
import type {
  Prediction,
  PredictorState,
  RandomSource,
  TransitionPattern
} from '../predictor/types';

export const TOTAL_ROUNDS = 20;
export const WARM_UP_ROUNDS = 4;

export type GameState = {
  rounds: readonly RoundRecord[];
  predictor: PredictorState;
  pendingPrediction: Prediction | null;
  playerScore: number;
  computerScore: number;
};

export type PredictabilityLabel =
  | 'Not enough data'
  | 'Hard to read'
  | 'Some patterns detected'
  | 'Predictable'
  | 'Very predictable';

export type GameStats = {
  correctPredictions: number;
  measurableMoves: number;
  accuracy: number | null;
  currentConfidence: number | null;
  mostFrequentMove: Move | null;
  repeatRate: number | null;
  strongestTransition: TransitionPattern | null;
  label: PredictabilityLabel;
};

export function createGame(random: RandomSource): GameState {
  const predictor = createPredictorState();
  return {
    rounds: [],
    predictor,
    pendingPrediction: predictNextMove(predictor, random),
    playerScore: 0,
    computerScore: 0
  };
}

export function playRound(state: GameState, playerMove: Move, random: RandomSource): GameState {
  if (state.rounds.length >= TOTAL_ROUNDS || !state.pendingPrediction) return state;

  // The pending prediction was created before this move existed. Only after the
  // round is fully resolved do we pass the player's choice to the predictor.
  const prediction = state.pendingPrediction;
  const computerMove = moveThatBeats(prediction.move);
  const winner = getRoundWinner(playerMove, computerMove);
  const record: RoundRecord = {
    round: state.rounds.length + 1,
    prediction: prediction.move,
    predictionConfidence: prediction.confidence,
    playerMove,
    computerMove,
    winner,
    measurable: state.rounds.length >= WARM_UP_ROUNDS
  };
  const predictor = observeMove(state.predictor, playerMove);
  const isComplete = record.round === TOTAL_ROUNDS;

  return {
    rounds: [...state.rounds, record],
    predictor,
    pendingPrediction: isComplete ? null : predictNextMove(predictor, random),
    playerScore: state.playerScore + (winner === 'player' ? 1 : 0),
    computerScore: state.computerScore + (winner === 'computer' ? 1 : 0)
  };
}

export function getPredictabilityLabel(
  correctPredictions: number,
  measurableMoves: number
): PredictabilityLabel {
  if (measurableMoves < 6) return 'Not enough data';
  const accuracy = correctPredictions / measurableMoves;
  if (accuracy < 0.42) return 'Hard to read';
  if (accuracy < 0.58) return 'Some patterns detected';
  if (accuracy < 0.75) return 'Predictable';
  return 'Very predictable';
}

export function getGameStats(state: GameState): GameStats {
  const measurableRounds = state.rounds.filter((round) => round.measurable);
  const correctPredictions = measurableRounds.filter(
    (round) => round.prediction === round.playerMove
  ).length;
  const measurableMoves = measurableRounds.length;
  const moveCount = state.predictor.history.length;
  const maximum = Math.max(
    state.predictor.totals.rock,
    state.predictor.totals.paper,
    state.predictor.totals.scissors
  );
  const mostFrequentMove =
    moveCount === 0
      ? null
      : (MOVES.find((move) => state.predictor.totals[move] === maximum) ?? null);
  const repeats = state.predictor.history.reduce((count, move, index, history) => {
    return index > 0 && move === history[index - 1] ? count + 1 : count;
  }, 0);
  const latestMeasurable = measurableRounds.at(-1);

  return {
    correctPredictions,
    measurableMoves,
    accuracy: measurableMoves > 0 ? correctPredictions / measurableMoves : null,
    currentConfidence: latestMeasurable?.predictionConfidence ?? null,
    mostFrequentMove,
    repeatRate: moveCount > 1 ? repeats / (moveCount - 1) : null,
    strongestTransition: getStrongestTransition(state.predictor),
    label: getPredictabilityLabel(correctPredictions, measurableMoves)
  };
}
