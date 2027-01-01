/**
 * resultColumns.ts
 *
 * The measurements that the screens put in their results tables.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { StringManager } from "../../i18n/StringManager.js";
import type { ControlRun } from "../model/ControlRun.js";
import { formatSigned } from "./formatSigned.js";
import type { ResultColumn } from "./ResultsTableNode.js";

const strings = () => StringManager.getInstance().getCommonStrings();

const fill = (pattern: TReadOnlyProperty<string>, value: string) => StringUtils.fillIn(pattern, { value });

export function createOvershootColumn(goal?: ResultColumn["goal"]): ResultColumn {
  const { overshootStringProperty, degreesPatternStringProperty } = strings();
  return {
    title: overshootStringProperty,
    textOf: (run) => fill(degreesPatternStringProperty, toFixed(run.overshoot, 1)),
    dependencies: [degreesPatternStringProperty],
    ...(goal ? { goal } : {}),
  };
}

function createTimeColumn(
  title: TReadOnlyProperty<string>,
  timeOf: (run: ControlRun) => number | null,
  isMeasured: (run: ControlRun) => boolean,
): ResultColumn {
  const { secondsPatternStringProperty, neverSettledStringProperty, noDisturbanceStringProperty } = strings();
  return {
    title,
    textOf: (run) => {
      const time = timeOf(run);
      if (!isMeasured(run)) {
        return noDisturbanceStringProperty.value;
      }
      return time === null ? neverSettledStringProperty.value : fill(secondsPatternStringProperty, toFixed(time, 0));
    },
    dependencies: [secondsPatternStringProperty, neverSettledStringProperty, noDisturbanceStringProperty],
  };
}

export function createSettlingTimeColumn(): ResultColumn {
  return createTimeColumn(
    strings().settlingTimeStringProperty,
    (run) => run.settlingTime,
    () => true,
  );
}

export function createRecoveryTimeColumn(): ResultColumn {
  return createTimeColumn(
    strings().recoveryTimeStringProperty,
    (run) => run.recoveryTime,
    (run) => run.settings.disturbance !== "none",
  );
}

export function createFinalErrorColumn(): ResultColumn {
  const { finalErrorStringProperty, degreesPatternStringProperty, neverSettledStringProperty } = strings();
  return {
    title: finalErrorStringProperty,
    textOf: ({ finalError }) =>
      finalError === null
        ? neverSettledStringProperty.value
        : fill(degreesPatternStringProperty, formatSigned(finalError, 1)),
    dependencies: [degreesPatternStringProperty, neverSettledStringProperty],
  };
}
