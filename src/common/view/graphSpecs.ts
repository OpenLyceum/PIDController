/**
 * graphSpecs.ts
 *
 * The temperature graph of every screen, and the curve of the power.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { StringManager } from "../../i18n/StringManager.js";
import PIDControllerColors from "../../PIDControllerColors.js";
import { SAFE_TEMPERATURE_RANGE } from "../../PIDControllerConstants.js";
import type { ControlRun } from "../model/ControlRun.js";
import type { RunGraphSpec } from "./RunGraphNode.js";

const TEMPERATURE_GRAPH_HEIGHT = 205;
export const POWER_GRAPH_HEIGHT = 120;

export type TemperatureGraphOptions = {
  /** Half the width of the band around the target (°C). */
  readonly tolerance?: number;
  /** Draws the reading of the sensor while this is true. */
  readonly isSensorShownProperty?: TReadOnlyProperty<boolean>;
};

export function createTemperatureGraphSpec(options: TemperatureGraphOptions = {}): RunGraphSpec {
  const strings = StringManager.getInstance().getCommonStrings();
  const { tolerance, isSensorShownProperty } = options;
  const getTemperatures = (run: ControlRun) => run.temperatures;
  return {
    title: strings.temperatureTitleStringProperty,
    height: TEMPERATURE_GRAPH_HEIGHT,
    range: SAFE_TEMPERATURE_RANGE,
    tick: 20,
    series: [
      ...(isSensorShownProperty
        ? [
            {
              name: strings.sensorStringProperty,
              color: PIDControllerColors.sensorColorProperty,
              lineWidth: 1.5,
              getValues: (run: ControlRun) => run.readings,
              visibleProperty: isSensorShownProperty,
            },
          ]
        : []),
      {
        name: strings.waterStringProperty,
        color: PIDControllerColors.temperatureColorProperty,
        getValues: getTemperatures,
      },
    ],
    levels: [
      {
        name: strings.targetStringProperty,
        color: PIDControllerColors.targetColorProperty,
        getValue: (run) => run.settings.target,
        ...(tolerance ? { tolerance } : {}),
      },
    ],
    getPreviousValues: getTemperatures,
    hasTimeLabels: false,
  };
}

export function createPowerSeries(): RunGraphSpec["series"][number] {
  return {
    name: StringManager.getInstance().getCommonStrings().powerStringProperty,
    color: PIDControllerColors.powerColorProperty,
    lineWidth: 2,
    getValues: (run) => run.powers,
  };
}
