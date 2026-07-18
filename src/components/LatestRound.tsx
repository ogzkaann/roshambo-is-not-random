import type { Move, RoundRecord } from '../game/types';

const symbols: Record<Move, string> = { rock: '●', paper: '▰', scissors: '✦' };

function outcomeCopy(winner: RoundRecord['winner']): string {
  if (winner === 'computer') return 'The predictor read you.';
  if (winner === 'player') return 'You broke the pattern.';
  return 'No edge this round.';
}

type LatestRoundProps = {
  round: RoundRecord | undefined;
};

export function LatestRound({ round }: LatestRoundProps) {
  if (!round) {
    return (
      <section className="latest-round latest-round--empty" aria-label="Latest round">
        <p className="eyebrow">Ready when you are</p>
        <p>Make a move. The predictor has already committed to its first guess.</p>
      </section>
    );
  }

  return (
    <section className="latest-round result-enter" aria-live="polite" aria-atomic="true">
      <div className="round-verdict">
        <p className="eyebrow">Round {round.round}</p>
        <p className="verdict">{outcomeCopy(round.winner)}</p>
      </div>
      <dl className="reveal-grid">
        <div>
          <dt>Predicted</dt>
          <dd>
            <span aria-hidden="true">{symbols[round.prediction]}</span> {round.prediction}
          </dd>
        </div>
        <div>
          <dt>You chose</dt>
          <dd>
            <span aria-hidden="true">{symbols[round.playerMove]}</span> {round.playerMove}
          </dd>
        </div>
        <div>
          <dt>Computer</dt>
          <dd>
            <span aria-hidden="true">{symbols[round.computerMove]}</span> {round.computerMove}
          </dd>
        </div>
      </dl>
    </section>
  );
}
