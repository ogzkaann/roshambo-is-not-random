import { AnalysisPanel } from './components/AnalysisPanel';
import { ChoiceControls } from './components/ChoiceControls';
import { FinalResult } from './components/FinalResult';
import { LatestRound } from './components/LatestRound';
import { MoveHistory } from './components/MoveHistory';
import { getGameStats, TOTAL_ROUNDS, WARM_UP_ROUNDS } from './game/gameEngine';
import { useGame } from './hooks/useGame';
import type { RandomSource } from './predictor/types';
import './styles/app.css';

type AppProps = {
  random?: RandomSource;
};

export function App({ random }: AppProps) {
  const { game, isResolving, choose, restart, isComplete } = useGame(random);
  const stats = getGameStats(game);
  const latestRound = game.rounds.at(-1);
  const displayRound = Math.min(game.rounds.length + 1, TOTAL_ROUNDS);
  const inWarmUp = !isComplete && game.rounds.length < WARM_UP_ROUNDS;

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="project-mark" href="https://github.com/ogzkaann/roshambo-is-not-random">
          <span aria-hidden="true">R / P / S</span>
          <span>Statistical experiment</span>
        </a>
        <p className="round-count">
          Round <strong>{displayRound}</strong> / {TOTAL_ROUNDS}
        </p>
      </header>

      <main>
        <section className="intro" aria-labelledby="page-title">
          <p className="eyebrow">Roshambo is not random</p>
          <h1 id="page-title">How predictable are you?</h1>
          <p className="lede">
            A small statistical predictor watches your habits, commits to a guess, then plays the
            move that would beat it.
          </p>
        </section>

        <section className="game" aria-label="Rock Paper Scissors game">
          <div className="status-row">
            <div className="scores" aria-label="Score">
              <p>
                <span>You</span> <strong>{game.playerScore}</strong>
              </p>
              <span className="score-divider" aria-hidden="true" />
              <p>
                <span>Predictor</span> <strong>{game.computerScore}</strong>
              </p>
            </div>
            <p className={inWarmUp ? 'phase phase--warm' : 'phase'}>
              {isComplete
                ? 'Complete'
                : inWarmUp
                  ? `Warm-up · ${String(WARM_UP_ROUNDS - game.rounds.length)} left`
                  : 'Measuring patterns'}
            </p>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-label="Game progress"
            aria-valuemin={0}
            aria-valuemax={TOTAL_ROUNDS}
            aria-valuenow={game.rounds.length}
          >
            <span style={{ width: `${String((game.rounds.length / TOTAL_ROUNDS) * 100)}%` }} />
          </div>

          {!isComplete && (
            <div className="play-area">
              <div className="choice-heading">
                <h2>Choose your move</h2>
                <p>The next prediction stays hidden until you commit.</p>
              </div>
              <ChoiceControls disabled={isResolving} onChoose={choose} />
            </div>
          )}

          {isComplete ? (
            <FinalResult game={game} stats={stats} onRestart={restart} />
          ) : (
            <LatestRound round={latestRound} />
          )}
        </section>

        <div className="lower-grid">
          <AnalysisPanel stats={stats} />
          <MoveHistory rounds={game.rounds} />
        </div>
      </main>

      <footer>
        <p>Pure TypeScript · no AI service · predictions stay in your browser</p>
      </footer>
    </div>
  );
}
