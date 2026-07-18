import type { GameState, GameStats } from '../game/gameEngine';

type FinalResultProps = {
  game: GameState;
  stats: GameStats;
  onRestart: () => void;
};

export function FinalResult({ game, stats, onRestart }: FinalResultProps) {
  return (
    <section className="final-result result-enter" aria-labelledby="final-title">
      <p className="eyebrow">20 rounds complete</p>
      <h2 id="final-title">{stats.label}</h2>
      <p className="final-statement">
        The predictor correctly guessed <strong>{stats.correctPredictions}</strong> of your{' '}
        <strong>{stats.measurableMoves}</strong> measurable moves.
      </p>
      <p className="final-context">
        Random guessing averages 33%. The first four rounds were warm-up and were not counted.
      </p>
      <dl className="final-score">
        <div>
          <dt>You</dt>
          <dd>{game.playerScore}</dd>
        </div>
        <div>
          <dt>Predictor</dt>
          <dd>{game.computerScore}</dd>
        </div>
      </dl>
      <button className="restart-button" type="button" onClick={onRestart}>
        Play again
      </button>
    </section>
  );
}
