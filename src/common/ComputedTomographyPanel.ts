/**
 * ComputedTomographyPanel.ts
 *
 * A pre-themed Panel that automatically uses ComputedTomographyColors for background and
 * border. Use this for all control panels and info boxes in the sim so that
 * default / projector mode switching is handled automatically.
 *
 * ── Basic usage ───────────────────────────────────────────────────────────────
 *
 *   import { ComputedTomographyPanel } from "../../common/ComputedTomographyPanel.js";
 *   import { VBox, Text } from "scenerystack/scenery";
 *
 *   const content = new VBox({
 *     children: [ new Text("label"), slider ],
 *     spacing: 8,
 *   });
 *   const panel = new ComputedTomographyPanel(content);
 *
 * ── Overriding defaults ───────────────────────────────────────────────────────
 *
 *   // Wider margins, sharper corners, custom stroke
 *   const panel = new ComputedTomographyPanel(content, { xMargin: 20, cornerRadius: 0 });
 *
 *   // Transparent background (decorative border only)
 *   const panel = new ComputedTomographyPanel(content, { fill: "transparent" });
 */

import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { Node } from "scenerystack/scenery";
import { Panel, type PanelOptions } from "scenerystack/sun";
import ComputedTomographyColors from "../ComputedTomographyColors.js";
import { PANEL_CORNER_RADIUS } from "../ComputedTomographyConstants.js";

/** @public */
export type ComputedTomographyPanelOptions = PanelOptions;

/** Pre-themed Panel wrapper for control panels and info boxes. @public */
export class ComputedTomographyPanel extends Panel {
  public constructor(content: Node, providedOptions?: ComputedTomographyPanelOptions) {
    const options = optionize<ComputedTomographyPanelOptions, EmptySelfOptions, PanelOptions>()(
      {
        fill: ComputedTomographyColors.panelBackgroundColorProperty,
        stroke: ComputedTomographyColors.panelBorderColorProperty,
        cornerRadius: PANEL_CORNER_RADIUS,
        xMargin: 12,
        yMargin: 10,
      },
      providedOptions,
    );
    super(content, options);
  }
}
