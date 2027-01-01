/**
 * StressTestScreenView.ts
 *
 * The controller with a noisy, late sensor and limited power, and three goals to meet.
 */

import { DerivedProperty } from "scenerystack/axon";
import { Range, toFixed } from "scenerystack/dot";
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import { StringUtils } from "scenerystack/phetcommon";
import type { ScreenViewOptions } from "scenerystack/sim";
import { ControlScreenView } from "../../common/view/ControlScreenView.js";
import { createPowerSeries, createTemperatureGraphSpec, POWER_GRAPH_HEIGHT } from "../../common/view/graphSpecs.js";
import type { ResultColumn } from "../../common/view/ResultsTableNode.js";
import { createOvershootColumn } from "../../common/view/resultColumns.js";
import { StringManager } from "../../i18n/StringManager.js";
import PIDControllerColors from "../../PIDControllerColors.js";
import { LIMIT_TIME_GOAL, OVERSHOOT_GOAL, POWER_LIMIT, TOLERANCE } from "../../PIDControllerConstants.js";
import { judgeRun } from "../model/judgeRun.js";
import type { StressTestModel } from "../model/StressTestModel.js";
import { StressTestControlPanel } from "./StressTestControlPanel.js";
import { StressTestScreenSummaryContent } from "./StressTestScreenSummaryContent.js";
import { createResultProperty } from "./stressTestDescriptions.js";

export type StressTestScreenViewOptions = ScreenViewOptions;

export class StressTestScreenView extends ControlScreenView {
  public constructor(model: StressTestModel, providedOptions?: StressTestScreenViewOptions) {
    const common = StringManager.getInstance().getCommonStrings();
    const strings = StringManager.getInstance().getStressTestStrings();
    const resultProperty = createResultProperty(model);
    const isSensorShownProperty = new DerivedProperty(
      [model.hasNoiseProperty, model.hasDelayProperty],
      (hasNoise, hasDelay) => hasNoise || hasDelay,
    );
    super(
      model,
      {
        temperatureGraph: createTemperatureGraphSpec({ tolerance: TOLERANCE, isSensorShownProperty }),
        powerGraph: {
          title: common.powerTitleStringProperty,
          height: POWER_GRAPH_HEIGHT,
          range: new Range(-600, 800),
          tick: 200,
          series: [
            {
              name: strings.requestStringProperty,
              color: PIDControllerColors.requestColorProperty,
              lineWidth: 1.5,
              getValues: (run) => run.requests,
              visibleProperty: model.hasPowerLimitProperty,
            },
            createPowerSeries(),
          ],
          levels: [POWER_LIMIT, -POWER_LIMIT].map((limit) => ({
            ...(limit > 0 ? { name: strings.limitStringProperty } : {}),
            color: PIDControllerColors.limitColorProperty,
            getValue: () => limit,
            visibleProperty: model.hasPowerLimitProperty,
          })),
          hasTimeLabels: true,
        },
        resultColumns: createGoalColumns(),
        resultProperty,
        controlPanel: new StressTestControlPanel(model, resultProperty),
        isSensorShownProperty,
      },
      optionize<StressTestScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
        { screenSummaryContent: new StressTestScreenSummaryContent(model, resultProperty) },
        providedOptions,
      ),
    );
  }
}

function createGoalColumns(): ResultColumn[] {
  const common = StringManager.getInstance().getCommonStrings();
  const strings = StringManager.getInstance().getStressTestStrings();
  const createGoalText = (pattern: typeof common.degreesPatternStringProperty, value: number) =>
    new DerivedProperty([strings.atMostPatternStringProperty, pattern], (atMost, unitPattern) =>
      StringUtils.fillIn(atMost, { value: StringUtils.fillIn(unitPattern, { value }) }),
    );
  return [
    createOvershootColumn({
      text: createGoalText(common.degreesPatternStringProperty, OVERSHOOT_GOAL),
      isMet: (run) => judgeRun(run).meetsOvershoot,
    }),
    {
      title: strings.lateDeviationStringProperty,
      textOf: (run) =>
        run.isTripped
          ? common.neverSettledStringProperty.value
          : StringUtils.fillIn(common.degreesPatternStringProperty, { value: toFixed(run.lateDeviation, 1) }),
      dependencies: [common.neverSettledStringProperty, common.degreesPatternStringProperty],
      goal: {
        text: createGoalText(common.degreesPatternStringProperty, TOLERANCE),
        isMet: (run) => judgeRun(run).meetsTolerance,
      },
    },
    {
      title: strings.timeAtLimitStringProperty,
      textOf: (run) => StringUtils.fillIn(common.secondsPatternStringProperty, { value: toFixed(run.timeAtLimit, 0) }),
      dependencies: [common.secondsPatternStringProperty],
      goal: {
        text: createGoalText(common.secondsPatternStringProperty, LIMIT_TIME_GOAL),
        isMet: (run) => judgeRun(run).meetsLimitTime,
      },
    },
  ];
}
