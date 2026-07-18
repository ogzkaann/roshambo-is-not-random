import { useCallback, useEffect, useReducer } from 'react';
import { createGame, playRound, TOTAL_ROUNDS, type GameState } from '../game/gameEngine';
import type { Move } from '../game/types';
import type { RandomSource } from '../predictor/types';

type InteractiveGameState = {
  game: GameState;
  isResolving: boolean;
};

type Action =
  | { type: 'choose'; move: Move; random: RandomSource }
  | { type: 'settle' }
  | { type: 'restart'; random: RandomSource };

function reducer(state: InteractiveGameState, action: Action): InteractiveGameState {
  if (action.type === 'settle') return { ...state, isResolving: false };
  if (action.type === 'restart') {
    return { game: createGame(action.random), isResolving: false };
  }
  if (state.isResolving || state.game.rounds.length >= TOTAL_ROUNDS) return state;

  return {
    game: playRound(state.game, action.move, action.random),
    isResolving: true
  };
}

export function useGame(random: RandomSource = Math.random) {
  const [state, dispatch] = useReducer(reducer, random, (randomSource): InteractiveGameState => ({
    game: createGame(randomSource),
    isResolving: false
  }));

  useEffect(() => {
    if (!state.isResolving) return;
    const timeout = window.setTimeout(() => dispatch({ type: 'settle' }), 220);
    return () => window.clearTimeout(timeout);
  }, [state.isResolving]);

  const choose = useCallback((move: Move) => dispatch({ type: 'choose', move, random }), [random]);
  const restart = useCallback(() => dispatch({ type: 'restart', random }), [random]);

  useEffect(() => {
    const shortcuts: Record<string, Move> = { r: 'rock', p: 'paper', s: 'scissors' };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;
      const move = shortcuts[event.key.toLowerCase()];
      if (move) choose(move);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [choose]);

  return {
    ...state,
    choose,
    restart,
    isComplete: state.game.rounds.length === TOTAL_ROUNDS
  };
}
