/**
 * IntegralAndDerivativeScreenView.ts
 *
 * All three terms of the controller, each with its own curve in the power graph.
 */

import { Range } from "scenerystack/dot";
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenViewOptions } from "scenerystack/sim";
import { ControlScreenView } from "../../common/view/ControlScreenView.js";
import { createPowerSeries, createTemperatureGraphSpec, POWER_GRAPH_HEIGHT } from "../../common/view/graphSpecs.js";
import {
  createFinalErrorColumn,
  createOvershootColumn,
  createRecoveryTimeColumn,
  createSettlingTimeColumn,
} from "../../common/view/resultColumns.js";
import { StringManager } from "../../i18n/StringManager.js";
import PIDControllerColors from "../../PIDControllerColors.js";
import type { IntegralAndDerivativeModel } from "../model/IntegralAndDerivativeModel.js";
import { IntegralAndDerivativeControlPanel } from "./IntegralAndDerivativeControlPanel.js";
import { IntegralAndDerivativeScreenSummaryContent } from "./IntegralAndDerivativeScreenSummaryContent.js";
import { createResultProperty } from "./integralAndDerivativeDescriptions.js";

export type IntegralAndDerivativeScreenViewOptions = ScreenViewOptions;

export class IntegralAndDerivativeScreenView extends ControlScreenView {
  public constructor(model: IntegralAndDerivativeModel, providedOptions?: IntegralAndDerivativeScreenViewOptions) {
    const strings = StringManager.getInstance().getCommonStrings();
    const terms = StringManager.getInstance().getIntegralDerivativeStrings();
    const resultProperty = createResultProperty(model);
    super(
      model,
      {
        temperatureGraph: createTemperatureGraphSpec(),
        powerGraph: {
          title: strings.powerTitleStringProperty,
          height: POWER_GRAPH_HEIGHT,
          range: new Range(-200, 400),
          tick: 200,
          series: [
            {
              name: terms.derivativeTermStringProperty,
              color: PIDControllerColors.derivativeTermColorProperty,
              lineWidth: 2,
              getValues: (run) => run.derivativeTerms,
            },
            {
              name: terms.integralTermStringProperty,
              color: PIDControllerColors.integralTermColorProperty,
              lineWidth: 2,
              getValues: (run) => run.integralTerms,
            },
            {
              name: terms.proportionalTermStringProperty,
              color: PIDControllerColors.proportionalTermColorProperty,
              lineWidth: 2,
              getValues: (run) => run.proportionalTerms,
            },
            createPowerSeries(),
          ],
          hasTimeLabels: true,
        },
        resultColumns: [
          createFinalErrorColumn(),
          createOvershootColumn(),
          createSettlingTimeColumn(),
          createRecoveryTimeColumn(),
        ],
        resultProperty,
        controlPanel: new IntegralAndDerivativeControlPanel(model, resultProperty),
      },
      optionize<IntegralAndDerivativeScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
        { screenSummaryContent: new IntegralAndDerivativeScreenSummaryContent(model, resultProperty) },
        providedOptions,
      ),
    );
  }
}
