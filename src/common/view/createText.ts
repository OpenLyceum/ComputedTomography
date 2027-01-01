/**
 * createText.ts
 *
 * One line of themed text that shrinks to fit a width, for titles and readouts.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { Text, type TextOptions } from "scenerystack/scenery";
import ComputedTomographyColors from "../../ComputedTomographyColors.js";
import { FONTS } from "../../ComputedTomographyConstants.js";

export function createText(string: TReadOnlyProperty<string>, maxWidth: number, options?: TextOptions): Text {
  return new Text(string, {
    font: FONTS.LABEL,
    fill: ComputedTomographyColors.textColorProperty,
    maxWidth,
    ...options,
  });
}
