/**
 * IntegralAndDerivativeScreen.ts
 *
 * The top-level Screen component. It wires together the model and view
 * factories and passes screen-level options (name, background color, tandem)
 * to the parent Screen class.
 *
 * Registered in the screens array in src/main.ts. Its home-screen and navigation-bar
 * icons come from createIntegralAndDerivativeIcon() in src/common/PIDControllerScreenIcons.ts
 * (see doc/multi-screen.md).
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import { createIntegralAndDerivativeIcon } from "../common/PIDControllerScreenIcons.js";
import PIDControllerColors from "../PIDControllerColors.js";
import { IntegralAndDerivativeModel } from "./model/IntegralAndDerivativeModel.js";
import { IntegralAndDerivativeKeyboardHelpContent } from "./view/IntegralAndDerivativeKeyboardHelpContent.js";
import { IntegralAndDerivativeScreenView } from "./view/IntegralAndDerivativeScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type IntegralAndDerivativeScreenOptions = ScreenOptions & { tandem: Tandem };

export class IntegralAndDerivativeScreen extends Screen<IntegralAndDerivativeModel, IntegralAndDerivativeScreenView> {
  public constructor(options: IntegralAndDerivativeScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () => new IntegralAndDerivativeModel(),
      // View factory — receives the model instance
      (model) =>
        new IntegralAndDerivativeScreenView(model, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<IntegralAndDerivativeScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: PIDControllerColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new IntegralAndDerivativeKeyboardHelpContent(),
          homeScreenIcon: createIntegralAndDerivativeIcon(),
          navigationBarIcon: createIntegralAndDerivativeIcon(),
        },
        options,
      ),
    );
  }
}
