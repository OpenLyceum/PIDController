/**
 * StressTestScreenSummaryContent.ts
 *
 * Screen summary for this screen. The result is given only once the run is over.
 */

import { DerivedProperty, PatternStringProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { ScreenSummaryContent } from "scenerystack/sim";
import { createProgressProperty } from "../../common/view/runDescriptions.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { StressTestModel } from "../model/StressTestModel.js";
import { createStressesProperty } from "./stressTestDescriptions.js";

export class StressTestScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: StressTestModel, resultProperty: TReadOnlyProperty<string>) {
    const a11y = StringManager.getInstance().getStressTestA11yStrings();
    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: new PatternStringProperty(a11y.currentDetailsPatternStringProperty, {
        proportional: new DerivedProperty([model.proportionalGainProperty], (value) => toFixed(value, 0)),
        integral: new DerivedProperty([model.integralGainProperty], (value) => toFixed(value, 1)),
        derivative: new DerivedProperty([model.derivativeGainProperty], (value) => toFixed(value, 0)),
        stresses: createStressesProperty(model),
        progress: createProgressProperty(model.player, resultProperty),
      }),
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });
  }
}
