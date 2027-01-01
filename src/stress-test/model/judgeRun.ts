/**
 * judgeRun.ts
 *
 * Checks a run against the three goals of the stress test, and names the most
 * useful thing to look at when one is missed.
 */

import type { ControlRun } from "../../common/model/ControlRun.js";
import { LIMIT_TIME_GOAL, OVERSHOOT_GOAL, TOLERANCE } from "../../PIDControllerConstants.js";

/** What to say about the run. */
type Advice = "passed" | "addStresses" | "windup" | "tripped" | "overshoot" | "tolerance" | "limitTime";

export type GoalCheck = {
  readonly meetsTolerance: boolean;
  readonly meetsOvershoot: boolean;
  readonly meetsLimitTime: boolean;
  readonly advice: Advice;
};

export function judgeRun(run: ControlRun): GoalCheck {
  const { hasNoise, hasDelay, hasPowerLimit, hasAntiWindup, integralGain } = run.settings;
  const meetsTolerance = run.lateDeviation <= TOLERANCE;
  const meetsOvershoot = !run.isTripped && run.overshoot <= OVERSHOOT_GOAL;
  const meetsLimitTime = !run.isTripped && run.timeAtLimit <= LIMIT_TIME_GOAL;
  const goals = { meetsTolerance, meetsOvershoot, meetsLimitTime };

  if (meetsTolerance && meetsOvershoot && meetsLimitTime) {
    return { ...goals, advice: hasNoise && hasDelay && hasPowerLimit ? "passed" : "addStresses" };
  }
  // The integral grows while the plate is at its limit, and then pushes the temperature past the target.
  if (!meetsOvershoot && hasPowerLimit && !hasAntiWindup && integralGain > 0 && run.timeAtLimit > 0) {
    return { ...goals, advice: "windup" };
  }
  if (run.isTripped) {
    return { ...goals, advice: "tripped" };
  }
  return { ...goals, advice: !meetsOvershoot ? "overshoot" : !meetsTolerance ? "tolerance" : "limitTime" };
}
