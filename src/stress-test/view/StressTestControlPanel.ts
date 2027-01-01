/**
 * StressTestControlPanel.ts
 *
 * The three gains, the stresses on the loop, and the verdict.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import type { Node } from "scenerystack/scenery";
import { PIDControllerPanel } from "../../common/PIDControllerPanel.js";
import { createStatusText } from "../../common/view/createScreenControls.js";
import { createVerdictText } from "../../common/view/createVerdictText.js";
import {
  createDerivativeGainControl,
  createIntegralGainControl,
  createPreviousRunCheckbox,
  createProportionalGainControl,
} from "../../common/view/gainControls.js";
import { createCheckbox, createHeading, panelColumn } from "../../common/view/panelControls.js";
import { StringManager } from "../../i18n/StringManager.js";
import { CONTROL_PANEL_WIDTH } from "../../PIDControllerConstants.js";
import type { StressTestModel } from "../model/StressTestModel.js";

export class StressTestControlPanel extends PIDControllerPanel {
  /** Focusable controls in traversal order. */
  public readonly focusOrder: Node[];

  public constructor(model: StressTestModel, resultProperty: TReadOnlyProperty<string>) {
    const strings = StringManager.getInstance().getStressTestStrings();
    const { controls } = StringManager.getInstance().getStressTestA11yStrings();
    const gainControls = [
      createProportionalGainControl(model.proportionalGainProperty),
      createIntegralGainControl(model.integralGainProperty),
      createDerivativeGainControl(model.derivativeGainProperty),
    ];
    const stressCheckboxes = [
      createCheckbox(model.hasNoiseProperty, strings.noiseStringProperty, controls.noiseHelpStringProperty),
      createCheckbox(model.hasDelayProperty, strings.delayStringProperty, controls.delayHelpStringProperty),
      createCheckbox(
        model.hasPowerLimitProperty,
        strings.powerLimitStringProperty,
        controls.powerLimitHelpStringProperty,
      ),
    ];
    const antiWindupCheckbox = createCheckbox(
      model.hasAntiWindupProperty,
      strings.antiWindupStringProperty,
      controls.antiWindupHelpStringProperty,
    );
    const previousCheckbox = createPreviousRunCheckbox(model.player);
    super(
      panelColumn([
        ...gainControls,
        antiWindupCheckbox,
        createHeading(strings.stressesStringProperty),
        ...stressCheckboxes,
        previousCheckbox,
        createStatusText(strings.instructionsStringProperty, CONTROL_PANEL_WIDTH - 24, 50),
        createVerdictText(
          resultProperty,
          new DerivedProperty([model.checkProperty], ({ advice }) => advice === "passed" || advice === "addStresses"),
        ),
      ]),
      { minWidth: CONTROL_PANEL_WIDTH, maxWidth: CONTROL_PANEL_WIDTH },
    );
    this.focusOrder = [...gainControls, antiWindupCheckbox, ...stressCheckboxes, previousCheckbox];
  }
}
