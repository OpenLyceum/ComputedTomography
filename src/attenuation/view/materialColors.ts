/**
 * materialColors.ts
 *
 * The color of each material, in the beam, the graphs and the table.
 */

import ComputedTomographyColors from "../../ComputedTomographyColors.js";
import type { Material } from "../model/AttenuationModel.js";

const COLORS = {
  lung: ComputedTomographyColors.lungColorProperty,
  softTissue: ComputedTomographyColors.softTissueColorProperty,
  bone: ComputedTomographyColors.boneColorProperty,
} as const;

export function materialColorProperty(material: Material) {
  return COLORS[material];
}
