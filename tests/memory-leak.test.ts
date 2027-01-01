/**
 * Memory-leak regression suite (fleet standard).
 *
 * List every model/view object that links Properties, adds listeners, or owns child
 * nodes, with a factory that builds a fresh instance. The shared harness in
 * tests/helpers/memoryLeak.ts (template-owned) checks that each one is garbage
 * collected after dispose() and leaves no survivors across repeated cycles
 * (idempotentDispose: true also checks a second dispose()). Add sim-specific leak
 * tests below using forceGC().
 */

import { NumberProperty, Property } from "scenerystack/axon";
import { ChoiceCheck } from "../src/common/model/ChoiceCheck.js";
import type { RunSettings } from "../src/common/model/ControlRun.js";
import { RunClock } from "../src/common/model/RunClock.js";
import { RunPlayer } from "../src/common/model/RunPlayer.js";
import { TimeModel } from "../src/common/TimeModel.js";
import { IntegralAndDerivativeModel } from "../src/integral-derivative/model/IntegralAndDerivativeModel.js";
import { ProportionalModel } from "../src/proportional/model/ProportionalModel.js";
import { StressTestModel } from "../src/stress-test/model/StressTestModel.js";
import { describeDisposalLeaks } from "./helpers/memoryLeak.js";

const SETTINGS: RunSettings = {
  target: 60,
  heatLoss: 2,
  proportionalGain: 15,
  integralGain: 0,
  derivativeGain: 0,
  disturbance: "none",
  hasNoise: false,
  hasDelay: false,
  hasPowerLimit: false,
  hasAntiWindup: false,
};

describeDisposalLeaks([
  { name: "TimeModel", create: () => new TimeModel(), idempotentDispose: true },
  { name: "ChoiceCheck", create: () => new ChoiceCheck<string>("a") },
  { name: "RunClock", create: () => new RunClock(new NumberProperty(1)) },
  { name: "RunPlayer", create: () => new RunPlayer(new Property(SETTINGS)) },
  { name: "ProportionalModel", create: () => new ProportionalModel() },
  { name: "IntegralAndDerivativeModel", create: () => new IntegralAndDerivativeModel() },
  { name: "StressTestModel", create: () => new StressTestModel() },
]);
