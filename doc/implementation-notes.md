# Implementation notes — PID Controller

Developer-facing notes for `pid-controller`. The physics and every configured number are described for educators in
[model.md](model.md).

## Architecture

```
src/
  common/model/         ControlRun (the whole run and its measurements), RunPlayer, RunClock, ChoiceCheck, seeded noise
  common/view/          ControlScreenView and its parts: cup, graphs, results table, gain sliders, time controls
  proportional/         ProportionalModel; target, heat loss, prediction of where the temperature settles
  integral-derivative/  IntegralAndDerivativeModel; three gains, disturbance
  stress-test/          StressTestModel, judgeRun; stresses, anti-windup, goals and advice
```

- Each model derives one `RunSettings` object from its controls, and `RunPlayer` derives an immutable `ControlRun` from that. The cup, graphs,
  table and descriptions all read its samples at the clock's time.
- Each screen has a `*Descriptions.ts` module for the text that the panel, the spoken responses and the summary share.

## Key design decisions

- **The run is worked out ahead of time.** It does not depend on the frame rate, can be stepped backward, and is the same for the whole class.
  It takes 960 Runge–Kutta steps, fast enough to redo while a slider moves.
- **Changing a setting rewinds.** If the run had been watched to its end, it becomes the dashed "previous run". A run abandoned halfway does not.
- **Curves are drawn once per run** and uncovered with a growing clip area. Redrawing a thousand points per curve in every frame would be slow,
  and resampling a noisy curve would make it flicker.
- **Predictions are kept honest.** The choice is submitted when the run starts, by Play or by a step button.
- **Stresses are checkboxes, not sliders,** so that students can name the effect of each one, and everyone meets the same test.
- **Lifetime.** View nodes live as long as the sim and have no `dispose`. The models define one and are in the leak suite.

## Testing

- `tests/common/model/ControlRun.test.ts` checks the steady error against its formula, the run against a continuous controller on a much
  finer step, the energy balance, and the effect of each term, disturbance and stress.
- `tests/stress-test/model` checks that the starting gains fail under stress, that a fair share of gains passes with anti-windup, and the
  windup advice. It also covers the previous run.
- `tests/proportional/model` compares the named outcome with the run, and checks that every setting settles.
- `tests/common/model/RunClock.test.ts` covers the start, end, steps and speeds. `tests/memory-leak.test.ts` covers the models.
- Fuzz with a free port: `FUZZ_SEED=n FUZZ_PORT=5299 npm run test:fuzz:quick`.
