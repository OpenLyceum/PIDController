/**
 * IntegralAndDerivativeControlPanel.ts
 *
 * The three gains, the disturbance, and what the run showed.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import type { Node } from "scenerystack/scenery";
import type { Disturbance } from "../../common/model/ControlRun.js";
import { PIDControllerPanel } from "../../common/PIDControllerPanel.js";
import { createStatusText } from "../../common/view/createScreenControls.js";
import {
  createDerivativeGainControl,
  createIntegralGainControl,
  createPreviousRunCheckbox,
  createProportionalGainControl,
} from "../../common/view/gainControls.js";
import { createHeading, createRadioGroup, panelColumn } from "../../common/view/panelControls.js";
import { StringManager } from "../../i18n/StringManager.js";
import { CONTROL_PANEL_WIDTH } from "../../PIDControllerConstants.js";
import type { IntegralAndDerivativeModel } from "../model/IntegralAndDerivativeModel.js";

const TEXT_WIDTH = CONTROL_PANEL_WIDTH - 24;

export class IntegralAndDerivativeControlPanel extends PIDControllerPanel {
  /** Focusable controls in traversal order. */
  public readonly focusOrder: Node[];

  public constructor(model: IntegralAndDerivativeModel, resultProperty: TReadOnlyProperty<string>) {
    const strings = StringManager.getInstance().getIntegralDerivativeStrings();
    const { controls } = StringManager.getInstance().getIntegralAndDerivativeA11yStrings();
    const proportionalControl = createProportionalGainControl(model.proportionalGainProperty);
    const integralControl = createIntegralGainControl(model.integralGainProperty);
    const derivativeControl = createDerivativeGainControl(model.derivativeGainProperty);
    const disturbanceGroup = createRadioGroup<Disturbance>(
      model.disturbanceProperty,
      [
        { value: "none", label: strings.noneStringProperty },
        { value: "lid", label: strings.openLidStringProperty },
        { value: "coldWater", label: strings.addColdWaterStringProperty },
      ],
      strings.disturbanceStringProperty,
      controls.disturbanceHelpStringProperty,
    );
    const previousCheckbox = createPreviousRunCheckbox(model.player);
    super(
      panelColumn([
        proportionalControl,
        integralControl,
        derivativeControl,
        createHeading(strings.disturbanceStringProperty),
        disturbanceGroup,
        previousCheckbox,
        createStatusText(strings.instructionsStringProperty, TEXT_WIDTH, 80),
        createStatusText(resultProperty, TEXT_WIDTH, 110),
      ]),
      { minWidth: CONTROL_PANEL_WIDTH, maxWidth: CONTROL_PANEL_WIDTH },
    );
    this.focusOrder = [proportionalControl, integralControl, derivativeControl, disturbanceGroup, previousCheckbox];
  }
}
