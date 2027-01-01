/**
 * IntegralAndDerivativeModel.ts
 *
 * All three terms, with an ideal sensor and plate, and a disturbance halfway
 * through the run.
 */

import { DerivedProperty, NumberProperty, StringUnionProperty, type TReadOnlyProperty } from "scenerystack/axon";
import type { TModel } from "scenerystack/joist";
import type { Disturbance, RunSettings } from "../../common/model/ControlRun.js";
import { RunPlayer } from "../../common/model/RunPlayer.js";
import {
  DERIVATIVE_GAIN_RANGE,
  HEAT_LOSS_DEFAULT,
  INTEGRAL_GAIN_RANGE,
  INTEGRAL_SCREEN_GAIN_DEFAULT,
  PROPORTIONAL_GAIN_RANGE,
  TARGET_DEFAULT,
} from "../../PIDControllerConstants.js";

export class IntegralAndDerivativeModel implements TModel {
  public readonly proportionalGainProperty = new NumberProperty(INTEGRAL_SCREEN_GAIN_DEFAULT, {
    range: PROPORTIONAL_GAIN_RANGE,
  });
  public readonly integralGainProperty = new NumberProperty(0, { range: INTEGRAL_GAIN_RANGE });
  public readonly derivativeGainProperty = new NumberProperty(0, { range: DERIVATIVE_GAIN_RANGE });
  public readonly disturbanceProperty = new StringUnionProperty<Disturbance>("none", {
    validValues: ["none", "lid", "coldWater"],
  });

  public readonly player: RunPlayer;
  private readonly settingsProperty: TReadOnlyProperty<RunSettings>;

  public constructor() {
    this.settingsProperty = new DerivedProperty(
      [this.proportionalGainProperty, this.integralGainProperty, this.derivativeGainProperty, this.disturbanceProperty],
      (proportionalGain, integralGain, derivativeGain, disturbance): RunSettings => ({
        target: TARGET_DEFAULT,
        heatLoss: HEAT_LOSS_DEFAULT,
        proportionalGain,
        integralGain,
        derivativeGain,
        disturbance,
        hasNoise: false,
        hasDelay: false,
        hasPowerLimit: false,
        hasAntiWindup: false,
      }),
    );
    this.player = new RunPlayer(this.settingsProperty);
  }

  public step(dt: number): void {
    this.player.step(dt);
  }

  public reset(): void {
    this.proportionalGainProperty.reset();
    this.integralGainProperty.reset();
    this.derivativeGainProperty.reset();
    this.disturbanceProperty.reset();
    this.player.reset();
  }

  public dispose(): void {
    this.player.dispose();
    this.settingsProperty.dispose();
    this.disturbanceProperty.dispose();
    this.derivativeGainProperty.dispose();
    this.integralGainProperty.dispose();
    this.proportionalGainProperty.dispose();
  }
}
