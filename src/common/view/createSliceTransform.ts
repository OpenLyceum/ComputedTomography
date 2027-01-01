/**
 * createSliceTransform.ts
 *
 * Maps slice coordinates (cm, y up) to a square view with the slice's center in the middle.
 */

import { Vector2 } from "scenerystack/dot";
import { ModelViewTransform2 } from "scenerystack/phetcommon";

/** @param scale - pixels per cm */
export function createSliceTransform(size: number, scale: number): ModelViewTransform2 {
  return ModelViewTransform2.createSinglePointScaleInvertedYMapping(
    Vector2.ZERO,
    new Vector2(size / 2, size / 2),
    scale,
  );
}
