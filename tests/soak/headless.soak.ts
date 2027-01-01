/**
 * By-hand headless soak: npm run test:soak:headless (never in CI).
 *
 * List the screens exactly as main.ts builds them. The harness in
 * tests/helpers/headlessSoak.ts (template-owned) presses every control, sets every slider,
 * steps, switches screens, flips the color profile and locale, presses Reset All, and
 * fails when listener counts, node counts or retained heap rise after every round.
 *
 * Add `actions` for what only this sim can do (record/clear, add/remove objects) and
 * `exclude` for controls that must not be pressed headless.
 */

import { StringProperty } from "scenerystack/axon";
import { Tandem } from "scenerystack/tandem";
import { IntegralAndDerivativeScreen } from "../../src/integral-derivative/IntegralAndDerivativeScreen.js";
import PIDControllerColors from "../../src/PIDControllerColors.js";
import { ProportionalScreen } from "../../src/proportional/ProportionalScreen.js";
import { StressTestScreen } from "../../src/stress-test/StressTestScreen.js";
import { describeHeadlessSoak } from "../helpers/headlessSoak.js";

describeHeadlessSoak({
  screens: () => [
    new ProportionalScreen({ name: new StringProperty("Proportional"), tandem: Tandem.OPT_OUT }),
    new IntegralAndDerivativeScreen({ name: new StringProperty("Integral and Derivative"), tandem: Tandem.OPT_OUT }),
    new StressTestScreen({ name: new StringProperty("Stress Test"), tandem: Tandem.OPT_OUT }),
  ],
  tracked: () => ({ PIDControllerColors }),
});
