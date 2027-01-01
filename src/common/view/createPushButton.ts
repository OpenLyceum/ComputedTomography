/**
 * createPushButton.ts
 *
 * A flat, light push button with a text label.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { Text } from "scenerystack/scenery";
import { RectangularPushButton } from "scenerystack/sun";
import { FONTS } from "../../ComputedTomographyConstants.js";
import { FLAT_PANEL_PUSH_BUTTON_OPTIONS, LIGHT_SURFACE_TEXT_FILL } from "../ComputedTomographyButtonOptions.js";

export function createPushButton(
  label: TReadOnlyProperty<string>,
  helpText: TReadOnlyProperty<string>,
  listener: () => void,
  maxTextWidth = 120,
): RectangularPushButton {
  return new RectangularPushButton({
    ...FLAT_PANEL_PUSH_BUTTON_OPTIONS,
    content: new Text(label, { font: FONTS.LABEL, fill: LIGHT_SURFACE_TEXT_FILL, maxWidth: maxTextWidth }),
    xMargin: 10,
    yMargin: 6,
    listener,
    accessibleName: label,
    accessibleHelpText: helpText,
  });
}
