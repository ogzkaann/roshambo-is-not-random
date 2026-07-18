# Roshambo is not random

> Most Rock–Paper–Scissors games choose randomly. This one watches how you play, predicts your next move, and measures how readable your habits become.

[Play the live experiment](https://ogzkaann.github.io/roshambo-is-not-random/) · 20 rounds · browser-only · no account required

![Roshambo is not random interface](./docs/screenshot.png)

## Why this exists

People are poor random-number generators. This compact project makes that idea tangible: the computer commits to a prediction before every move, counters that prediction, and shows exactly what it learned. After four warm-up rounds, it measures prediction accuracy against the 33% random-guess baseline.

## How the predictor works

This is a lightweight statistical predictor—not an AI service and not a machine-learning platform. It combines:

- overall move frequency;
- frequency within the six most recent moves;
- first-order transitions, such as what usually follows Rock;
- Laplace smoothing so no move ever has zero probability.

When a transition has enough evidence, the blend weights it most heavily. For example, if `Rock → Paper` occurs four times in five opportunities, that pattern influences the next prediction after Rock. The prediction is saved before the player acts; only the resolved move updates the model.

## Architecture

```text
src/
  components/   accessible presentation
  game/         rules, turn orchestration, scoring, results
  hooks/        interaction lock, keyboard input, state lifecycle
  predictor/    probability helpers and adaptive model
  styles/       responsive visual system
```

React owns presentation and interaction state. Pure TypeScript modules own game rules and prediction, keeping current-round input outside the prediction path and making the behavior deterministic under a seeded random source.

## Run locally

Requires Node.js 20 or newer.

```bash
npm ci
npm run dev
```

Quality checks:

```bash
npm run lint
npm run typecheck
npm test
npm run test:coverage
npm run build
```

Vitest and React Testing Library cover winner rules, smoothing, confidence, frequency and transition learning, leakage prevention, predictability labels, game completion, restart, keyboard controls, and accessible rendering.

## Decisions and limitations

- Four warm-up rounds leave 16 measurable predictions in a 20-round game.
- Confidence is the blended probability assigned to the chosen prediction.
- The model learns only within the current session; restarting clears it by design.
- First-order transitions can detect short habits but not deeper multi-step sequences.
- Accuracy describes this session only and is not a psychological assessment.

The original Create React App version is preserved on [`legacy/random-roshambo`](https://github.com/ogzkaann/roshambo-is-not-random/tree/legacy/random-roshambo) and the annotated [`legacy-v1`](https://github.com/ogzkaann/roshambo-is-not-random/releases/tag/legacy-v1) tag.
