/**
 * runDescriptions.ts
 *
 * Localized text about a run that every screen needs, for its panel, its spoken
 * responses and its summary.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { StringManager } from "../../i18n/StringManager.js";
import type { RunPlayer } from "../model/RunPlayer.js";
import { formatSigned } from "./formatSigned.js";

/** Temperature and power at the present time. */
export function describeState({ runProperty, clock }: RunPlayer): string {
  const run = runProperty.value;
  const time = clock.timer.timeProperty.value;
  const i = run.indexAt(time);
  return StringUtils.fillIn(StringManager.getInstance().getCommonA11yStrings().statePatternStringProperty, {
    temperature: toFixed(run.temperatures[i] ?? 0, 1),
    power: formatSigned(time > 0 ? (run.powers[i] ?? 0) : 0, 0),
  });
}

/** Whether the run waits, goes on, or is over, and then its result. */
export function createProgressProperty(
  { clock }: RunPlayer,
  resultProperty: TReadOnlyProperty<string>,
): TReadOnlyProperty<string> {
  const a11y = StringManager.getInstance().getCommonA11yStrings();
  return new DerivedProperty(
    [
      clock.hasStartedProperty,
      clock.isOverProperty,
      resultProperty,
      a11y.waitingStringProperty,
      a11y.runningStringProperty,
    ],
    (hasStarted, isOver, result, waiting, running) => (isOver ? result : hasStarted ? running : waiting),
  );
}
