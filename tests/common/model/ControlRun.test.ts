import { describe, expect, it } from "vitest";
import { ControlRun, type RunSettings } from "../../../src/common/model/ControlRun.js";
import { createGaussianNoise } from "../../../src/common/model/createGaussianNoise.js";
import {
  CONTROL_INTERVAL,
  DISTURBANCE_TIME,
  PLATE_CONDUCTANCE,
  PLATE_HEAT_CAPACITY,
  POWER_LIMIT,
  ROOM_TEMPERATURE,
  RUN_DURATION,
  WATER_HEAT_CAPACITY,
} from "../../../src/PIDControllerConstants.js";

const settings = (changes: Partial<RunSettings> = {}): RunSettings => ({
  target: 60,
  heatLoss: 2,
  proportionalGain: 40,
  integralGain: 0,
  derivativeGain: 0,
  disturbance: "none",
  hasNoise: false,
  hasDelay: false,
  hasPowerLimit: false,
  hasAntiWindup: false,
  ...changes,
});

/** The same loop with continuous control and a much finer Euler step. */
function fineTemperatures({ target, heatLoss, proportionalGain, integralGain, derivativeGain }: RunSettings) {
  const dt = 0.0005;
  let water = ROOM_TEMPERATURE;
  let plate = ROOM_TEMPERATURE;
  let integral = 0;
  const samples = [water];
  for (let step = 1; step <= RUN_DURATION / dt; step++) {
    const flow = PLATE_CONDUCTANCE * (plate - water);
    const waterRate = (flow - heatLoss * (water - ROOM_TEMPERATURE)) / WATER_HEAT_CAPACITY;
    const error = target - water;
    integral += integralGain * error * dt;
    const power = proportionalGain * error + integral - derivativeGain * waterRate;
    water += waterRate * dt;
    plate += ((power - flow) / PLATE_HEAT_CAPACITY) * dt;
    if (step % Math.round(1 / dt) === 0) {
      samples.push(water);
    }
  }
  return samples;
}

describe("ControlRun", () => {
  it("leaves the steady error h (target − room) / (K + h) with proportional control alone", () => {
    for (const target of [10, 40, 60]) {
      for (const heatLoss of [1, 2, 4]) {
        for (const proportionalGain of [15, 30, 60]) {
          const run = new ControlRun(settings({ target, heatLoss, proportionalGain }));
          const expected = (-heatLoss * (target - ROOM_TEMPERATURE)) / (proportionalGain + heatLoss);
          expect(run.finalError).toBeCloseTo(expected, 1);
        }
      }
    }
  });

  it("agrees with a continuous controller on a fine time step", () => {
    for (const gains of [
      { proportionalGain: 15 },
      { proportionalGain: 60 },
      { proportionalGain: 40, integralGain: 0.4 },
      { proportionalGain: 40, integralGain: 0.4, derivativeGain: 200 },
    ]) {
      const run = new ControlRun(settings(gains));
      fineTemperatures(settings(gains)).forEach((temperature, second) => {
        expect(Math.abs((run.temperatures[second / CONTROL_INTERVAL] ?? 0) - temperature)).toBeLessThan(0.5);
      });
    }
  });

  it("conserves energy: heat supplied is stored or lost", () => {
    const run = new ControlRun(settings({ integralGain: 0.4, derivativeGain: 200 }));
    const last = run.temperatures.length - 1;
    const sum = (values: number[]) => values.slice(0, last).reduce((total, value) => total + value, 0);
    const supplied = sum(run.powers) * CONTROL_INTERVAL;
    const lost = sum(run.heatLosses) * CONTROL_INTERVAL;
    // In the steady state the plate is hotter than the water by the flow over its conductance.
    const waterRise = (run.temperatures[last] ?? 0) - ROOM_TEMPERATURE;
    const plateRise = waterRise + (run.heatLosses[last] ?? 0) / PLATE_CONDUCTANCE;
    const stored = WATER_HEAT_CAPACITY * waterRise + PLATE_HEAT_CAPACITY * plateRise;
    expect(Math.abs(supplied - stored - lost) / supplied).toBeLessThan(0.005);
  });

  it("removes the steady error with the integral term, also after the lid opens", () => {
    const withoutIntegral = new ControlRun(settings({ disturbance: "lid" }));
    const withIntegral = new ControlRun(settings({ disturbance: "lid", integralGain: 1 }));
    expect(withoutIntegral.finalError).toBeLessThan(-3);
    expect(Math.abs(withIntegral.finalError ?? 99)).toBeLessThan(0.2);
    expect(withIntegral.recoveryTime).not.toBeNull();
  });

  it("cuts the overshoot to less than half with the derivative term", () => {
    const withoutDerivative = new ControlRun(settings({ integralGain: 0.4 }));
    const withDerivative = new ControlRun(settings({ integralGain: 0.4, derivativeGain: 200 }));
    expect(withoutDerivative.overshoot).toBeGreaterThan(8);
    expect(withDerivative.overshoot).toBeLessThan(withoutDerivative.overshoot / 2);
  });

  it("drops the temperature at once when cold water arrives", () => {
    const run = new ControlRun(settings({ disturbance: "coldWater" }));
    const index = run.indexAt(DISTURBANCE_TIME);
    expect((run.temperatures[index - 1] ?? 0) - (run.temperatures[index] ?? 0)).toBeCloseTo(10, 1);
    expect(run.isDisturbedAt(DISTURBANCE_TIME - 1)).toBe(false);
    expect(run.isDisturbedAt(DISTURBANCE_TIME)).toBe(true);
    expect(run.overshoot).toBe(new ControlRun(settings()).overshoot);
  });

  it("ends early when growing oscillations leave the safe range", () => {
    const run = new ControlRun(settings({ proportionalGain: 10, integralGain: 3 }));
    expect(run.isTripped).toBe(true);
    expect(run.duration).toBeLessThan(RUN_DURATION);
    expect(run.settlingTime).toBeNull();
    expect(run.finalError).toBeNull();
    expect(run.indexAt(RUN_DURATION)).toBe(run.temperatures.length - 1);
  });

  it("stays at rest when the target is the room temperature", () => {
    const run = new ControlRun(settings({ target: ROOM_TEMPERATURE }));
    expect(run.overshoot).toBe(0);
    expect(run.settlingTime).toBe(0);
    expect(run.finalError).toBe(0);
  });

  it("keeps the power within its limit, and stops the integral there with anti-windup", () => {
    const limited = settings({ integralGain: 1, hasPowerLimit: true });
    const windup = new ControlRun(limited);
    const antiWindup = new ControlRun({ ...limited, hasAntiWindup: true });
    expect(Math.max(...windup.powers)).toBe(POWER_LIMIT);
    expect(Math.max(...windup.integralTerms)).toBeGreaterThan(2 * Math.max(...antiWindup.integralTerms));
    expect(windup.overshoot).toBeGreaterThan(antiWindup.overshoot);
  });

  it("reports the temperature late with a delay, and repeats the same noise", () => {
    const delayed = new ControlRun(settings({ hasDelay: true }));
    expect(delayed.readings[100]).toBe(delayed.temperatures[92]);
    const noisy = settings({ hasNoise: true });
    expect(new ControlRun(noisy).readings).toEqual(new ControlRun(noisy).readings);
    expect(new ControlRun(noisy).readings[5]).not.toBe(new ControlRun(noisy).temperatures[5]);
  });
});

describe("createGaussianNoise", () => {
  it("has mean 0 and standard deviation 1", () => {
    const values = createGaussianNoise(3, 20000);
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
    const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length;
    expect(mean).toBeCloseTo(0, 1);
    expect(variance).toBeCloseTo(1, 1);
  });
});
