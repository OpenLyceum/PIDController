/**
 * integralAndDerivativeDescriptions.ts
 *
 * Localized result of a run with all three terms, shared by the panel, the spoken
 * responses and the screen summary.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import type { Disturbance } from "../../common/model/ControlRun.js";
import { StringManager } from "../../i18n/StringManager.js";
import { SETTLING_BAND } from "../../PIDControllerConstants.js";
import type { IntegralAndDerivativeModel } from "../model/IntegralAndDerivativeModel.js";

/** What the run showed, or an empty string until it is over. */
export function createResultProperty({ player }: IntegralAndDerivativeModel): TReadOnlyProperty<string> {
  const strings = StringManager.getInstance().getIntegralDerivativeStrings();
  const common = StringManager.getInstance().getCommonStrings();
  return new DerivedProperty(
    [
      player.clock.isOverProperty,
      player.runProperty,
      common.trippedPatternStringProperty,
      strings.notSettledStringProperty,
      strings.steadyErrorPatternStringProperty,
      strings.creepingPatternStringProperty,
      strings.onTargetPatternStringProperty,
    ],
    (isOver, run, tripped, notSettled, steadyError, creeping, onTarget) => {
      if (!isOver) {
        return "";
      }
      if (run.isTripped) {
        return StringUtils.fillIn(tripped, { time: toFixed(run.duration, 0) });
      }
      if (run.finalError === null) {
        return notSettled;
      }
      const isOnTarget = Math.abs(run.finalError) < SETTLING_BAND;
      const pattern = run.settings.integralGain === 0 ? steadyError : isOnTarget ? onTarget : creeping;
      return StringUtils.fillIn(pattern, {
        error: toFixed(Math.abs(run.finalError), 1),
        power: toFixed(run.integralTerms.at(-1) ?? 0, 0),
      });
    },
  );
}

export function createDisturbanceNameProperty(
  disturbanceProperty: TReadOnlyProperty<Disturbance>,
): TReadOnlyProperty<string> {
  const strings = StringManager.getInstance().getIntegralDerivativeStrings();
  return new DerivedProperty(
    [
      disturbanceProperty,
      strings.noneStringProperty,
      strings.openLidStringProperty,
      strings.addColdWaterStringProperty,
    ],
    (disturbance, none, lid, coldWater) => ({ none, lid, coldWater })[disturbance],
  );
}
