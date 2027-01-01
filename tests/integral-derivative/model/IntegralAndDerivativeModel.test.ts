import { describe, expect, it } from "vitest";
import { IntegralAndDerivativeModel } from "../../../src/integral-derivative/model/IntegralAndDerivativeModel.js";

describe("IntegralAndDerivativeModel", () => {
  it("passes its settings to the run, and resets them", () => {
    const model = new IntegralAndDerivativeModel();
    model.proportionalGainProperty.value = 30;
    model.integralGainProperty.value = 0.5;
    model.derivativeGainProperty.value = 100;
    model.disturbanceProperty.value = "coldWater";
    expect(model.player.runProperty.value.settings).toMatchObject({
      proportionalGain: 30,
      integralGain: 0.5,
      derivativeGain: 100,
      disturbance: "coldWater",
    });
    model.reset();
    expect(model.player.runProperty.value.settings).toMatchObject({
      proportionalGain: 40,
      integralGain: 0,
      derivativeGain: 0,
      disturbance: "none",
    });
  });
});
