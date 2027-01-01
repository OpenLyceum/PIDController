import { beforeEach, describe, expect, it } from "vitest";
import { ProportionalModel } from "../../../src/proportional/model/ProportionalModel.js";

describe("ProportionalModel", () => {
  let model: ProportionalModel;
  beforeEach(() => {
    model = new ProportionalModel();
  });

  it("names the side of the target on which the temperature settles", () => {
    for (const target of [10, 15, 20, 25, 60]) {
      model.targetProperty.value = target;
      const error = model.player.runProperty.value.finalError ?? Number.NaN;
      expect(model.outcomeProperty.value).toBe(error < 0 ? "below" : error > 0 ? "above" : "at");
    }
  });

  it("settles within the safe range for every setting", () => {
    for (const target of [10, 60]) {
      for (const heatLoss of [0.5, 4]) {
        for (const gain of [5, 30, 60]) {
          model.targetProperty.value = target;
          model.heatLossProperty.value = heatLoss;
          model.proportionalGainProperty.value = gain;
          expect(model.player.runProperty.value.isTripped).toBe(false);
          expect(model.player.runProperty.value.finalError).not.toBeNull();
        }
      }
    }
  });

  it("locks the prediction at the start and withdraws it when a setting changes", () => {
    model.prediction.choiceProperty.value = "below";
    model.player.clock.advance(5);
    model.prediction.choiceProperty.value = "above";
    expect(model.prediction.submittedProperty.value).toBe("below");
    model.proportionalGainProperty.value = 20;
    expect(model.prediction.submittedProperty.value).toBeNull();
  });

  it("resets", () => {
    model.targetProperty.value = 30;
    model.heatLossProperty.value = 1;
    model.proportionalGainProperty.value = 50;
    model.prediction.choiceProperty.value = "above";
    model.player.clock.advance(500);
    model.reset();
    expect(model.targetProperty.value).toBe(60);
    expect(model.heatLossProperty.value).toBe(2);
    expect(model.proportionalGainProperty.value).toBe(15);
    expect(model.prediction.choiceProperty.value).toBe("at");
    expect(model.prediction.submittedProperty.value).toBeNull();
    expect(model.player.previousRunProperty.value).toBeNull();
  });
});
