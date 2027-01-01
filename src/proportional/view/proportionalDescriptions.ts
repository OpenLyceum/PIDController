/**
 * proportionalDescriptions.ts
 *
 * Localized result of a run with proportional control, shared by the panel, the
 * spoken responses and the screen summary.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { StringManager } from "../../i18n/StringManager.js";
import type { ProportionalModel } from "../model/ProportionalModel.js";

/** The result and feedback on the prediction, or an empty string until the run is over. */
export function createResultProperty(model: ProportionalModel): TReadOnlyProperty<string> {
  const strings = StringManager.getInstance().getProportionalStrings();
  const common = StringManager.getInstance().getCommonStrings();
  return new DerivedProperty(
    [
      model.prediction.submittedProperty,
      model.player.clock.isOverProperty,
      model.outcomeProperty,
      model.player.runProperty,
      common.correctStringProperty,
      common.incorrectStringProperty,
      strings.settlesBelowPatternStringProperty,
      strings.settlesAbovePatternStringProperty,
      strings.staysAtStringProperty,
    ],
    (submitted, isOver, outcome, run, correct, incorrect, below, above, at) => {
      if (submitted === null || !isOver) {
        return "";
      }
      const result = StringUtils.fillIn({ below, above, at }[outcome], {
        error: toFixed(Math.abs(run.finalError ?? 0), 1),
        power: toFixed(Math.abs(run.heatLosses.at(-1) ?? 0), 0),
      });
      return `${submitted === outcome ? correct : incorrect} ${result}`;
    },
  );
}
