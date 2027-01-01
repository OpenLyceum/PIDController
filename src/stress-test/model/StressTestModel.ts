/**
 * StressTestModel.ts
 *
 * A noisy, late sensor and a plate with limited power, added one at a time. The
 * lid always opens halfway. Students tune the controller to meet three goals.
 */

import { BooleanProperty, DerivedProperty, NumberProperty, type TReadOnlyProperty } from "scenerystack/axon";
import type { TModel } from "scenerystack/joist";
import type { RunSettings } from "../../common/model/ControlRun.js";
import { RunPlayer } from "../../common/model/RunPlayer.js";
import {
  DERIVATIVE_GAIN_RANGE,
  HEAT_LOSS_DEFAULT,
  INTEGRAL_GAIN_RANGE,
  INTEGRAL_SCREEN_GAIN_DEFAULT,
  PROPORTIONAL_GAIN_RANGE,
  TARGET_DEFAULT,
} from "../../PIDControllerConstants.js";
import { type GoalCheck, judgeRun } from "./judgeRun.js";

/** Starting gains that do well with an ideal sensor and plate. */
const INTEGRAL_GAIN_DEFAULT = 0.4;
const DERIVATIVE_GAIN_DEFAULT = 200;

export class StressTestModel implements TModel {
  public readonly proportionalGainProperty = new NumberProperty(INTEGRAL_SCREEN_GAIN_DEFAULT, {
    range: PROPORTIONAL_GAIN_RANGE,
  });
  public readonly integralGainProperty = new NumberProperty(INTEGRAL_GAIN_DEFAULT, { range: INTEGRAL_GAIN_RANGE });
  public readonly derivativeGainProperty = new NumberProperty(DERIVATIVE_GAIN_DEFAULT, {
    range: DERIVATIVE_GAIN_RANGE,
  });
  public readonly hasNoiseProperty = new BooleanProperty(false);
  public readonly hasDelayProperty = new BooleanProperty(false);
  public readonly hasPowerLimitProperty = new BooleanProperty(false);
  public readonly hasAntiWindupProperty = new BooleanProperty(false);

  public readonly player: RunPlayer;
  public readonly checkProperty: TReadOnlyProperty<GoalCheck>;
  private readonly settingsProperty: TReadOnlyProperty<RunSettings>;

  public constructor() {
    this.settingsProperty = new DerivedProperty(
      [
        this.proportionalGainProperty,
        this.integralGainProperty,
        this.derivativeGainProperty,
        this.hasNoiseProperty,
        this.hasDelayProperty,
        this.hasPowerLimitProperty,
        this.hasAntiWindupProperty,
      ],
      (
        proportionalGain,
        integralGain,
        derivativeGain,
        hasNoise,
        hasDelay,
        hasPowerLimit,
        hasAntiWindup,
      ): RunSettings => ({
        target: TARGET_DEFAULT,
        heatLoss: HEAT_LOSS_DEFAULT,
        proportionalGain,
        integralGain,
        derivativeGain,
        disturbance: "lid",
        hasNoise,
        hasDelay,
        hasPowerLimit,
        hasAntiWindup,
      }),
    );
    this.player = new RunPlayer(this.settingsProperty);
    this.checkProperty = new DerivedProperty([this.player.runProperty], judgeRun);
  }

  public step(dt: number): void {
    this.player.step(dt);
  }

  public reset(): void {
    for (const property of this.settings()) {
      property.reset();
    }
    this.player.reset();
  }

  public dispose(): void {
    this.checkProperty.dispose();
    this.player.dispose();
    this.settingsProperty.dispose();
    for (const property of this.settings()) {
      property.dispose();
    }
  }

  private settings() {
    return [
      this.proportionalGainProperty,
      this.integralGainProperty,
      this.derivativeGainProperty,
      this.hasNoiseProperty,
      this.hasDelayProperty,
      this.hasPowerLimitProperty,
      this.hasAntiWindupProperty,
    ];
  }
}
