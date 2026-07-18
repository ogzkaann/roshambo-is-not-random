import type { Move, RoundRecord } from '../game/types';

const symbols: Record<Move, string> = { rock: '●', paper: '▰', scissors: '✦' };

type MoveHistoryProps = {
  rounds: readonly RoundRecord[];
};

export function MoveHistory({ rounds }: MoveHistoryProps) {
  const recent = rounds.slice(-10);
  return (
    <section className="history" aria-label="Your recent moves">
      <p className="eyebrow">Your last moves</p>
      {recent.length === 0 ? (
        <p className="history-empty">—</p>
      ) : (
        <ol>
          {recent.map((round) => (
            <li key={round.round} title={`Round ${String(round.round)}: ${round.playerMove}`}>
              <span aria-hidden="true">{symbols[round.playerMove]}</span>
              <span className="sr-only">
                Round {round.round}: {round.playerMove}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
