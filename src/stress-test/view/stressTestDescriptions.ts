/**
 * stressTestDescriptions.ts
 *
 * Localized verdict on a run of the stress test, and the list of stresses, shared by
 * the panel, the spoken responses and the screen summary.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { StringManager } from "../../i18n/StringManager.js";
import type { StressTestModel } from "../model/StressTestModel.js";

/** How many goals the run met and what to try next, or an empty string until it is over. */
export function createResultProperty({ player, checkProperty }: StressTestModel): TReadOnlyProperty<string> {
  const strings = StringManager.getInstance().getStressTestStrings();
  const common = StringManager.getInstance().getCommonStrings();
  return new DerivedProperty(
    [
      player.clock.isOverProperty,
      player.runProperty,
      checkProperty,
      strings.goalsMetPatternStringProperty,
      strings.passedStringProperty,
      strings.addStressesStringProperty,
      strings.windupStringProperty,
      common.trippedPatternStringProperty,
      strings.adviseOvershootStringProperty,
      strings.adviseToleranceStringProperty,
      strings.adviseLimitTimeStringProperty,
    ],
    (isOver, run, check, goalsMet, passed, addStresses, windup, trippedPattern, overshoot, tolerance, limitTime) => {
      if (!isOver) {
        return "";
      }
      const tripped = StringUtils.fillIn(trippedPattern, { time: toFixed(run.duration, 0) });
      const windupAdvice = run.isTripped ? `${tripped} ${windup}` : windup;
      const advice = { passed, addStresses, windup: windupAdvice, tripped, overshoot, tolerance, limitTime }[
        check.advice
      ];
      const count = [check.meetsTolerance, check.meetsOvershoot, check.meetsLimitTime].filter(Boolean).length;
      return `${StringUtils.fillIn(goalsMet, { count })} ${advice}`;
    },
  );
}

/** The stresses that are switched on, in words. */
export function createStressesProperty(model: StressTestModel): TReadOnlyProperty<string> {
  const strings = StringManager.getInstance().getStressTestStrings();
  const a11y = StringManager.getInstance().getStressTestA11yStrings();
  return new DerivedProperty(
    [
      model.hasNoiseProperty,
      model.hasDelayProperty,
      model.hasPowerLimitProperty,
      model.hasAntiWindupProperty,
      strings.noiseStringProperty,
      strings.delayStringProperty,
      strings.powerLimitStringProperty,
      strings.antiWindupStringProperty,
      a11y.noStressesStringProperty,
    ],
    (hasNoise, hasDelay, hasLimit, hasAntiWindup, noise, delay, limit, antiWindup, none) => {
      const names = [
        ...(hasNoise ? [noise] : []),
        ...(hasDelay ? [delay] : []),
        ...(hasLimit ? [limit] : []),
        ...(hasAntiWindup ? [antiWindup] : []),
      ];
      return names.join(", ") || none;
    },
  );
}
