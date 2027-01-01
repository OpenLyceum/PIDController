# AGENTS.md — PID Controller

Sim-specific context for AI assistants. General SceneryStack guidance: [OpenLyceum/.github/AGENTS.md](https://github.com/OpenLyceum/.github/blob/main/AGENTS.md).
Physics for educators: [doc/model.md](doc/model.md). Architecture, design decisions and test coverage: [doc/implementation-notes.md](doc/implementation-notes.md).

## Project

PID Controller (`pid-controller`) has three screens: Proportional, Integral and Derivative, and Stress Test. Each runs the same control loop, which keeps a cup of water at a target temperature, with different settings on offer.

## Key files

| File | Purpose |
|---|---|
| `src/PIDControllerConstants.ts` | Ranges, defaults, thermal properties, goals and sizes |
| `src/common/model/ControlRun.ts` | One whole run, worked out at once from its settings, and its measurements |
| `src/common/model/RunPlayer.ts` | Plays the present run; keeps the last finished one for comparison |
| `src/common/model/RunClock.ts` | Time since the start; starts, stops and announces a run |
| `src/common/view/ControlScreenView.ts` | Layout shared by all three screens |
| `src/common/view/RunGraphNode.ts` | Graph against time, uncovered as the run goes on |
| `src/common/view/CupNode.ts` | Cup, lid, plate, heat-flow arrows and readouts |
| `src/common/view/ResultsTableNode.ts` | Measurements of this run and the previous one, with goals |
| `src/stress-test/model/judgeRun.ts` | The three goals, and which advice to give |

## Accessibility

- Results stay out of the panel, the table and the screen summary until the run is over.
- Each step button says the time, temperature and power. The end of a run says its result.

## Traps

- **The thermal constants carry the lessons.** With a faster plate, the derivative term no longer cuts the overshoot and the stress test passes without it. `ControlRun.test.ts` checks the overshoot, and `StressTestModel.test.ts` that a fair share of gains passes; rerun them after any change.
- **On the stress test, hardly any gains pass without anti-windup.** That is why `judgeRun` names windup before any other cause.
- **Settling is measured against the final temperature, not the target,** because proportional control alone never reaches the target.
- **The derivative acts on the reading, not on the error.** The signs agree, since the target never moves during a run.
- **Curves are cut off at the edge of the power graph.** Without a power limit, the first request can exceed 2000 W. The readout below the cup gives the true number.
- The Simulation preferences tab is empty; `PIDControllerPreferencesNode` gives its content 1 × 1 bounds so keyboard focus highlights do not assert.

## Compliance carve-outs

None yet.

## Testing

Run the unit and leak tests with `npm test`, and fuzz with a few seeds: `FUZZ_SEED=n FUZZ_PORT=<free port> npm run test:fuzz:quick`.
