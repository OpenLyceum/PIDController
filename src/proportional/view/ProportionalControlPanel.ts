/**
 * ProportionalControlPanel.ts
 *
 * The target, the heat loss and the gain, and the prediction with its result.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import type { Node } from "scenerystack/scenery";
import { PIDControllerPanel } from "../../common/PIDControllerPanel.js";
import { createStatusText } from "../../common/view/createScreenControls.js";
import { createVerdictText } from "../../common/view/createVerdictText.js";
import { createPreviousRunCheckbox, createProportionalGainControl } from "../../common/view/gainControls.js";
import { createHeading, createNumberControl, createRadioGroup, panelColumn } from "../../common/view/panelControls.js";
import { StringManager } from "../../i18n/StringManager.js";
import { CONTROL_PANEL_WIDTH, HEAT_LOSS_RANGE, TARGET_RANGE } from "../../PIDControllerConstants.js";
import type { Outcome, ProportionalModel } from "../model/ProportionalModel.js";

export class ProportionalControlPanel extends PIDControllerPanel {
  /** Focusable controls in traversal order. */
  public readonly focusOrder: Node[];

  public constructor(model: ProportionalModel, resultProperty: TReadOnlyProperty<string>) {
    const strings = StringManager.getInstance().getProportionalStrings();
    const common = StringManager.getInstance().getCommonStrings();
    const { controls } = StringManager.getInstance().getProportionalA11yStrings();
    const targetControl = createNumberControl({
      title: strings.targetTemperatureStringProperty,
      property: model.targetProperty,
      range: TARGET_RANGE,
      delta: 5,
      decimalPlaces: 0,
      valuePattern: common.degreesPatternStringProperty,
      helpText: controls.targetHelpStringProperty,
    });
    const gainControl = createProportionalGainControl(model.proportionalGainProperty);
    const heatLossControl = createNumberControl({
      title: strings.heatLossRateStringProperty,
      property: model.heatLossProperty,
      range: HEAT_LOSS_RANGE,
      delta: 0.5,
      decimalPlaces: 1,
      valuePattern: common.proportionalGainPatternStringProperty,
      helpText: controls.heatLossHelpStringProperty,
    });
    const predictionGroup = createRadioGroup<Outcome>(
      model.prediction.choiceProperty,
      [
        { value: "below", label: strings.belowStringProperty },
        { value: "at", label: strings.atStringProperty },
        { value: "above", label: strings.aboveStringProperty },
      ],
      strings.questionStringProperty,
      controls.questionHelpStringProperty,
    );
    const previousCheckbox = createPreviousRunCheckbox(model.player);
    super(
      panelColumn([
        targetControl,
        gainControl,
        heatLossControl,
        createHeading(strings.questionStringProperty),
        predictionGroup,
        createStatusText(strings.instructionsStringProperty, CONTROL_PANEL_WIDTH - 24, 50),
        previousCheckbox,
        createVerdictText(
          resultProperty,
          new DerivedProperty(
            [model.prediction.submittedProperty, model.outcomeProperty],
            (submitted, outcome) => submitted === outcome,
          ),
        ),
      ]),
      { minWidth: CONTROL_PANEL_WIDTH, maxWidth: CONTROL_PANEL_WIDTH },
    );
    this.focusOrder = [targetControl, gainControl, heatLossControl, predictionGroup, previousCheckbox];
  }
}
