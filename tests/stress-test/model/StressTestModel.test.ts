import { beforeEach, describe, expect, it } from "vitest";
import { StressTestModel } from "../../../src/stress-test/model/StressTestModel.js";

describe("StressTestModel", () => {
  let model: StressTestModel;
  const addStresses = () => {
    model.hasNoiseProperty.value = true;
    model.hasDelayProperty.value = true;
    model.hasPowerLimitProperty.value = true;
  };
  const tune = (proportional: number, integral: number, derivative: number) => {
    model.proportionalGainProperty.value = proportional;
    model.integralGainProperty.value = integral;
    model.derivativeGainProperty.value = derivative;
    return model.checkProperty.value.advice;
  };
  beforeEach(() => {
    model = new StressTestModel();
  });

  it("starts with gains that meet the goals only without the stresses", () => {
    expect(model.checkProperty.value.advice).toBe("addStresses");
    addStresses();
    expect(model.checkProperty.value.advice).toBe("windup");
  });

  it("can be passed with anti-windup, and not only by luck", () => {
    addStresses();
    model.hasAntiWindupProperty.value = true;
    let passes = 0;
    let trials = 0;
    for (let proportional = 30; proportional <= 50; proportional += 5) {
      for (const integral of [0.6, 0.8, 1, 1.2]) {
        for (const derivative of [100, 150, 200]) {
          trials++;
          passes += tune(proportional, integral, derivative) === "passed" ? 1 : 0;
        }
      }
    }
    expect(passes).toBeGreaterThan(trials / 4);
  });

  it("blames windup whenever anti-windup would have cured the overshoot", () => {
    addStresses();
    for (const proportional of [20, 40, 60]) {
      for (const integral of [0.4, 1, 2]) {
        for (const derivative of [0, 100, 200]) {
          model.hasAntiWindupProperty.value = true;
          tune(proportional, integral, derivative);
          const cured = model.checkProperty.value.meetsOvershoot;
          model.hasAntiWindupProperty.value = false;
          const check = model.checkProperty.value;
          if (cured && !check.meetsOvershoot) {
            expect(check.advice).toBe("windup");
          }
        }
      }
    }
  });

  it("keeps the last finished run for comparison, and resets", () => {
    const { player } = model;
    const first = player.runProperty.value;
    player.clock.advance(50);
    model.hasNoiseProperty.value = true;
    expect(player.previousRunProperty.value).toBeNull();
    model.hasNoiseProperty.value = false;
    player.clock.advance(1000);
    const finished = player.runProperty.value;
    model.integralGainProperty.value = 1;
    expect(player.previousRunProperty.value).toBe(finished);
    expect(finished.temperatures).toEqual(first.temperatures);
    expect(player.clock.hasStartedProperty.value).toBe(false);
    player.clock.advance(1000);
    player.showPreviousProperty.value = false;
    model.reset();
    expect(model.integralGainProperty.value).toBe(0.4);
    expect(player.previousRunProperty.value).toBeNull();
    expect(player.showPreviousProperty.value).toBe(true);
    expect(player.clock.hasStartedProperty.value).toBe(false);
    model.integralGainProperty.value = 1;
    expect(player.previousRunProperty.value).toBeNull();
  });
});
