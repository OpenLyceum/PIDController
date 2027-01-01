/**
 * ProportionalModel.ts
 *
 * The power is proportional to the distance from the target. Students predict where
 * the temperature settles.
 */

import { DerivedProperty, NumberProperty, type TReadOnlyProperty } from "scenerystack/axon";
import type { TModel } from "scenerystack/joist";
import { ChoiceCheck } from "../../common/model/ChoiceCheck.js";
import type { RunSettings } from "../../common/model/ControlRun.js";
import { RunPlayer } from "../../common/model/RunPlayer.js";
import {
  HEAT_LOSS_DEFAULT,
  HEAT_LOSS_RANGE,
  PROPORTIONAL_GAIN_RANGE,
  PROPORTIONAL_SCREEN_GAIN_DEFAULT,
  ROOM_TEMPERATURE,
  TARGET_DEFAULT,
  TARGET_RANGE,
} from "../../PIDControllerConstants.js";

/** Where the temperature settles, compared with the target. */
export type Outcome = "below" | "at" | "above";

export class ProportionalModel implements TModel {
  public readonly targetProperty = new NumberProperty(TARGET_DEFAULT, { range: TARGET_RANGE });
  public readonly heatLossProperty = new NumberProperty(HEAT_LOSS_DEFAULT, { range: HEAT_LOSS_RANGE });
  public readonly proportionalGainProperty = new NumberProperty(PROPORTIONAL_SCREEN_GAIN_DEFAULT, {
    range: PROPORTIONAL_GAIN_RANGE,
  });

  public readonly player: RunPlayer;

  /** Submitted when the run starts. */
  public readonly prediction = new ChoiceCheck<Outcome>("at");
  public readonly outcomeProperty: TReadOnlyProperty<Outcome>;

  private readonly settingsProperty: TReadOnlyProperty<RunSettings>;

  public constructor() {
    this.settingsProperty = new DerivedProperty(
      [this.targetProperty, this.heatLossProperty, this.proportionalGainProperty],
      (target, heatLoss, proportionalGain): RunSettings => ({
        target,
        heatLoss,
        proportionalGain,
        integralGain: 0,
        derivativeGain: 0,
        disturbance: "none",
        hasNoise: false,
        hasDelay: false,
        hasPowerLimit: false,
        hasAntiWindup: false,
      }),
    );
    this.outcomeProperty = new DerivedProperty([this.targetProperty], (target): Outcome => {
      return target > ROOM_TEMPERATURE ? "below" : target < ROOM_TEMPERATURE ? "above" : "at";
    });
    this.player = new RunPlayer(this.settingsProperty);
    this.player.clock.startedEmitter.addListener(() => this.prediction.submit());
    this.player.runProperty.lazyLink(() => this.prediction.clear());
  }

  public step(dt: number): void {
    this.player.step(dt);
  }

  public reset(): void {
    this.targetProperty.reset();
    this.heatLossProperty.reset();
    this.proportionalGainProperty.reset();
    this.player.reset();
    this.prediction.reset();
  }

  public dispose(): void {
    this.player.dispose();
    this.prediction.dispose();
    this.outcomeProperty.dispose();
    this.settingsProperty.dispose();
    this.proportionalGainProperty.dispose();
    this.heatLossProperty.dispose();
    this.targetProperty.dispose();
  }
}
