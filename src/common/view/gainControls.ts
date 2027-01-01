/**
 * gainControls.ts
 *
 * Sliders for the three gains, and the checkbox for the previous run.
 */

import type { NumberProperty } from "scenerystack/axon";
import { StringManager } from "../../i18n/StringManager.js";
import { DERIVATIVE_GAIN_RANGE, INTEGRAL_GAIN_RANGE, PROPORTIONAL_GAIN_RANGE } from "../../PIDControllerConstants.js";
import type { RunPlayer } from "../model/RunPlayer.js";
import { createCheckbox, createNumberControl } from "./panelControls.js";

export function createProportionalGainControl(property: NumberProperty) {
  const strings = StringManager.getInstance().getCommonStrings();
  return createNumberControl({
    title: strings.proportionalGainStringProperty,
    property,
    range: PROPORTIONAL_GAIN_RANGE,
    delta: 1,
    decimalPlaces: 0,
    valuePattern: strings.proportionalGainPatternStringProperty,
    helpText: StringManager.getInstance().getCommonA11yStrings().proportionalGainHelpStringProperty,
  });
}

export function createIntegralGainControl(property: NumberProperty) {
  const strings = StringManager.getInstance().getCommonStrings();
  return createNumberControl({
    title: strings.integralGainStringProperty,
    property,
    range: INTEGRAL_GAIN_RANGE,
    delta: 0.1,
    decimalPlaces: 1,
    valuePattern: strings.integralGainPatternStringProperty,
    helpText: StringManager.getInstance().getCommonA11yStrings().integralGainHelpStringProperty,
  });
}

export function createDerivativeGainControl(property: NumberProperty) {
  const strings = StringManager.getInstance().getCommonStrings();
  return createNumberControl({
    title: strings.derivativeGainStringProperty,
    property,
    range: DERIVATIVE_GAIN_RANGE,
    delta: 10,
    decimalPlaces: 0,
    valuePattern: strings.derivativeGainPatternStringProperty,
    helpText: StringManager.getInstance().getCommonA11yStrings().derivativeGainHelpStringProperty,
  });
}

export function createPreviousRunCheckbox(player: RunPlayer) {
  return createCheckbox(
    player.showPreviousProperty,
    StringManager.getInstance().getCommonStrings().showPreviousStringProperty,
    StringManager.getInstance().getCommonA11yStrings().showPreviousHelpStringProperty,
  );
}
