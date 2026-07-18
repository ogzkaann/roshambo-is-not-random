import type { GameStats } from '../game/gameEngine';
import type { Move } from '../game/types';

const moveLabel: Record<Move, string> = {
  rock: 'Rock',
  paper: 'Paper',
  scissors: 'Scissors'
};

function percent(value: number | null): string {
  return value === null ? 'Not enough data' : `${String(Math.round(value * 100))}%`;
}

type AnalysisPanelProps = {
  stats: GameStats;
};

export function AnalysisPanel({ stats }: AnalysisPanelProps) {
  const transition = stats.strongestTransition;

  return (
    <section className="analysis" aria-labelledby="analysis-title">
      <div className="analysis-heading">
        <p className="eyebrow" id="analysis-title">
          Pattern check
        </p>
        <p className="baseline">Random-guess baseline: 33%</p>
      </div>
      <dl className="metrics">
        <div>
          <dt>Accuracy</dt>
          <dd>{percent(stats.accuracy)}</dd>
        </div>
        <div>
          <dt>Latest confidence</dt>
          <dd>{percent(stats.currentConfidence)}</dd>
        </div>
        <div>
          <dt>Most played</dt>
          <dd>{stats.mostFrequentMove ? moveLabel[stats.mostFrequentMove] : 'No data yet'}</dd>
        </div>
        <div>
          <dt>Repeat rate</dt>
          <dd>{percent(stats.repeatRate)}</dd>
        </div>
      </dl>
      <p className="transition">
        <span>Strongest transition</span>
        {transition
          ? `${moveLabel[transition.from]} → ${moveLabel[transition.to]} · ${String(
              Math.round(transition.rate * 100)
            )}% across ${String(transition.sampleSize)} chances`
          : 'Not enough repeated situations yet'}
      </p>
    </section>
  );
}
