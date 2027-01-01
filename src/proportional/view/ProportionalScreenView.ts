/**
 * ProportionalScreenView.ts
 *
 * Proportional control of the temperature of a cup of water.
 */

import { Range } from "scenerystack/dot";
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenViewOptions } from "scenerystack/sim";
import { ControlScreenView } from "../../common/view/ControlScreenView.js";
import { createPowerSeries, createTemperatureGraphSpec, POWER_GRAPH_HEIGHT } from "../../common/view/graphSpecs.js";
import {
  createFinalErrorColumn,
  createOvershootColumn,
  createSettlingTimeColumn,
} from "../../common/view/resultColumns.js";
import { StringManager } from "../../i18n/StringManager.js";
import PIDControllerColors from "../../PIDControllerColors.js";
import type { ProportionalModel } from "../model/ProportionalModel.js";
import { ProportionalControlPanel } from "./ProportionalControlPanel.js";
import { ProportionalScreenSummaryContent } from "./ProportionalScreenSummaryContent.js";
import { createResultProperty } from "./proportionalDescriptions.js";

export type ProportionalScreenViewOptions = ScreenViewOptions;

export class ProportionalScreenView extends ControlScreenView {
  public constructor(model: ProportionalModel, providedOptions?: ProportionalScreenViewOptions) {
    const strings = StringManager.getInstance().getCommonStrings();
    const resultProperty = createResultProperty(model);
    super(
      model,
      {
        temperatureGraph: createTemperatureGraphSpec(),
        powerGraph: {
          title: strings.powerTitleStringProperty,
          height: POWER_GRAPH_HEIGHT,
          range: new Range(-100, 300),
          tick: 100,
          series: [
            {
              name: strings.heatLossStringProperty,
              color: PIDControllerColors.heatLossColorProperty,
              getValues: (run) => run.heatLosses,
            },
            createPowerSeries(),
          ],
          hasTimeLabels: true,
        },
        resultColumns: [createFinalErrorColumn(), createOvershootColumn(), createSettlingTimeColumn()],
        resultProperty,
        controlPanel: new ProportionalControlPanel(model, resultProperty),
      },
      optionize<ProportionalScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
        { screenSummaryContent: new ProportionalScreenSummaryContent(model, resultProperty) },
        providedOptions,
      ),
    );
  }
}
