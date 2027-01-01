/**
 * PIDControllerPanel.ts
 *
 * A pre-themed Panel that automatically uses PIDControllerColors for background and
 * border. Use this for all control panels and info boxes in the sim so that
 * default / projector mode switching is handled automatically.
 *
 * ── Basic usage ───────────────────────────────────────────────────────────────
 *
 *   import { PIDControllerPanel } from "../../common/PIDControllerPanel.js";
 *   import { VBox, Text } from "scenerystack/scenery";
 *
 *   const content = new VBox({
 *     children: [ new Text("label"), slider ],
 *     spacing: 8,
 *   });
 *   const panel = new PIDControllerPanel(content);
 *
 * ── Overriding defaults ───────────────────────────────────────────────────────
 *
 *   // Wider margins, sharper corners, custom stroke
 *   const panel = new PIDControllerPanel(content, { xMargin: 20, cornerRadius: 0 });
 *
 *   // Transparent background (decorative border only)
 *   const panel = new PIDControllerPanel(content, { fill: "transparent" });
 */

import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { Node } from "scenerystack/scenery";
import { Panel, type PanelOptions } from "scenerystack/sun";
import PIDControllerColors from "../PIDControllerColors.js";
import { PANEL_CORNER_RADIUS } from "../PIDControllerConstants.js";

/** @public */
export type PIDControllerPanelOptions = PanelOptions;

/** Pre-themed Panel wrapper for control panels and info boxes. @public */
export class PIDControllerPanel extends Panel {
  public constructor(content: Node, providedOptions?: PIDControllerPanelOptions) {
    const options = optionize<PIDControllerPanelOptions, EmptySelfOptions, PanelOptions>()(
      {
        fill: PIDControllerColors.panelBackgroundColorProperty,
        stroke: PIDControllerColors.panelBorderColorProperty,
        cornerRadius: PANEL_CORNER_RADIUS,
        xMargin: 12,
        yMargin: 10,
      },
      providedOptions,
    );
    super(content, options);
  }
}
