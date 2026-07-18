export const MOVES = ['rock', 'paper', 'scissors'] as const;

export type Move = (typeof MOVES)[number];
export type RoundWinner = 'player' | 'computer' | 'draw';

export type MoveCounts = Record<Move, number>;

export type RoundRecord = {
  round: number;
  prediction: Move;
  predictionConfidence: number;
  playerMove: Move;
  computerMove: Move;
  winner: RoundWinner;
  measurable: boolean;
};
