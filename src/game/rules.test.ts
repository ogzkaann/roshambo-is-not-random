import { describe, expect, it } from 'vitest';
import { getRoundWinner, moveThatBeats } from './rules';
import { MOVES } from './types';

describe('Rock–Paper–Scissors rules', () => {
  it('maps every move to its counter', () => {
    expect(moveThatBeats('rock')).toBe('paper');
    expect(moveThatBeats('paper')).toBe('scissors');
    expect(moveThatBeats('scissors')).toBe('rock');
  });

  it.each([
    ['rock', 'scissors', 'player'],
    ['paper', 'rock', 'player'],
    ['scissors', 'paper', 'player'],
    ['rock', 'paper', 'computer'],
    ['paper', 'scissors', 'computer'],
    ['scissors', 'rock', 'computer']
  ] as const)('%s against %s is won by %s', (player, computer, winner) => {
    expect(getRoundWinner(player, computer)).toBe(winner);
  });

  it('scores matching moves as draws', () => {
    for (const move of MOVES) expect(getRoundWinner(move, move)).toBe('draw');
  });
});
