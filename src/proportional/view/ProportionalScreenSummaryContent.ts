/**
 * ProportionalScreenSummaryContent.ts
 *
 * Screen summary for this screen. The result is given only once the run is over.
 */

import { DerivedProperty, PatternStringProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { ScreenSummaryContent } from "scenerystack/sim";
import { createProgressProperty } from "../../common/view/runDescriptions.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { ProportionalModel } from "../model/ProportionalModel.js";

export class ProportionalScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: ProportionalModel, resultProperty: TReadOnlyProperty<string>) {
    const a11y = StringManager.getInstance().getProportionalA11yStrings();
    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: new PatternStringProperty(a11y.currentDetailsPatternStringProperty, {
        target: new DerivedProperty([model.targetProperty], (value) => toFixed(value, 0)),
        heatLoss: new DerivedProperty([model.heatLossProperty], (value) => toFixed(value, 1)),
        gain: new DerivedProperty([model.proportionalGainProperty], (value) => toFixed(value, 0)),
        progress: createProgressProperty(model.player, resultProperty),
      }),
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });
  }
}
