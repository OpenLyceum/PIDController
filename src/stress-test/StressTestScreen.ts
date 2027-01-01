/**
 * StressTestScreen.ts
 *
 * The top-level Screen component. It wires together the model and view
 * factories and passes screen-level options (name, background color, tandem)
 * to the parent Screen class.
 *
 * Registered in the screens array in src/main.ts. Its home-screen and navigation-bar
 * icons come from createStressTestIcon() in src/common/PIDControllerScreenIcons.ts
 * (see doc/multi-screen.md).
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import { createStressTestIcon } from "../common/PIDControllerScreenIcons.js";
import PIDControllerColors from "../PIDControllerColors.js";
import { StressTestModel } from "./model/StressTestModel.js";
import { StressTestKeyboardHelpContent } from "./view/StressTestKeyboardHelpContent.js";
import { StressTestScreenView } from "./view/StressTestScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type StressTestScreenOptions = ScreenOptions & { tandem: Tandem };

export class StressTestScreen extends Screen<StressTestModel, StressTestScreenView> {
  public constructor(options: StressTestScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () => new StressTestModel(),
      // View factory — receives the model instance
      (model) =>
        new StressTestScreenView(model, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<StressTestScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: PIDControllerColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new StressTestKeyboardHelpContent(),
          homeScreenIcon: createStressTestIcon(),
          navigationBarIcon: createStressTestIcon(),
        },
        options,
      ),
    );
  }
}
