import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { TOTAL_ROUNDS } from './game/gameEngine';

describe('application behavior', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('renders accessible controls without revealing the pending prediction', () => {
    render(<App random={() => 0} />);
    expect(screen.getByRole('heading', { name: 'How predictable are you?' })).toBeVisible();
    expect(screen.getByRole('button', { name: /choose rock/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /choose paper/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /choose scissors/i })).toBeEnabled();
    expect(screen.queryByText('Predicted')).not.toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
  });

  it('supports keyboard play and blocks accidental double submissions', () => {
    render(<App random={() => 0} />);
    fireEvent.keyDown(window, { key: 'r' });
    fireEvent.keyDown(window, { key: 'p' });

    expect(screen.getByText('You chose')).toBeVisible();
    expect(screen.getAllByText('rock', { selector: 'dd' })).toHaveLength(2);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');
    expect(screen.getByRole('button', { name: /choose rock/i })).toBeDisabled();

    void act(() => vi.advanceTimersByTime(220));
    expect(screen.getByRole('button', { name: /choose rock/i })).toBeEnabled();
  });

  it('completes 20 rounds and restarts through state reset', () => {
    render(<App random={() => 0} />);

    for (let round = 0; round < TOTAL_ROUNDS; round += 1) {
      fireEvent.click(screen.getByRole('button', { name: /choose rock/i }));
      void act(() => vi.advanceTimersByTime(220));
    }

    expect(screen.getByText('20 rounds complete')).toBeVisible();
    expect(
      screen.getByRole('heading', { name: 'Very predictable' }).closest('section')
    ).toHaveTextContent('The predictor correctly guessed 16 of your 16 measurable moves.');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '20');
    expect(screen.queryByRole('button', { name: /choose rock/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Play again' }));
    expect(screen.getByRole('button', { name: /choose rock/i })).toBeEnabled();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
    expect(screen.getByText('Ready when you are')).toBeVisible();
  });
});
