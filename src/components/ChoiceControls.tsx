import { MOVES, type Move } from '../game/types';

const moveDetails: Record<Move, { symbol: string; shortcut: string }> = {
  rock: { symbol: '●', shortcut: 'R' },
  paper: { symbol: '▰', shortcut: 'P' },
  scissors: { symbol: '✦', shortcut: 'S' }
};

type ChoiceControlsProps = {
  disabled: boolean;
  onChoose: (move: Move) => void;
};

export function ChoiceControls({ disabled, onChoose }: ChoiceControlsProps) {
  return (
    <fieldset className="choices" disabled={disabled}>
      <legend className="sr-only">Choose your move</legend>
      {MOVES.map((move) => (
        <button
          className="choice-button"
          type="button"
          key={move}
          onClick={() => onChoose(move)}
          aria-label={`Choose ${move} (${moveDetails[move].shortcut} key)`}
        >
          <span className="choice-symbol" aria-hidden="true">
            {moveDetails[move].symbol}
          </span>
          <span className="choice-label">{move}</span>
          <kbd>{moveDetails[move].shortcut}</kbd>
        </button>
      ))}
    </fieldset>
  );
}
