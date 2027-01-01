/**
 * createText.ts
 *
 * One line of themed text that shrinks to fit a width, for titles and readouts.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { Text, type TextOptions } from "scenerystack/scenery";
import PIDControllerColors from "../../PIDControllerColors.js";
import { FONTS } from "../../PIDControllerConstants.js";

export function createText(string: TReadOnlyProperty<string>, maxWidth: number, options?: TextOptions): Text {
  return new Text(string, {
    font: FONTS.LABEL,
    fill: PIDControllerColors.textColorProperty,
    maxWidth,
    ...options,
  });
}
