import type { Move, RoundWinner } from './types';

const counterMove: Record<Move, Move> = {
  rock: 'paper',
  paper: 'scissors',
  scissors: 'rock'
};

export function moveThatBeats(move: Move): Move {
  return counterMove[move];
}

export function getRoundWinner(playerMove: Move, computerMove: Move): RoundWinner {
  if (playerMove === computerMove) return 'draw';
  return moveThatBeats(computerMove) === playerMove ? 'player' : 'computer';
}
