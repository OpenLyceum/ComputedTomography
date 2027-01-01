/**
 * hiddenSpot.ts
 *
 * A soft-tissue slice with a bone and a spot only slightly denser than its
 * surroundings. A case number always gives the same slice.
 */

import { Random, Vector2 } from "scenerystack/dot";
import { SOFT_TISSUE_ATTENUATION, SPOT_CONTRAST, SPOT_RADIUS } from "../../ComputedTomographyConstants.js";
import type { Phantom } from "../../common/model/phantom.js";

const BODY = { x: 0, y: 0, radius: 8.5, attenuation: SOFT_TISSUE_ATTENUATION } as const;
/** The bone at the bottom of every slice. @internal */
export const SPINE = { x: 0, y: -6.3, radius: 1.3, attenuation: 0.3 } as const;

/** Distance of the spot from the center (cm), clear of the patch where grain is measured. */
const NEAREST = 3.2;
const FARTHEST = 6;
/** Least distance between the centers of the spot and the spine (cm). */
const SPINE_CLEARANCE = 4;

export type HiddenSpot = { readonly phantom: Phantom; readonly spot: Vector2 };

export function createHiddenSpot(caseNumber: number): HiddenSpot {
  const random = new Random({ seed: caseNumber / 1000 });
  let spot: Vector2;
  do {
    spot = Vector2.createPolar(random.nextDoubleBetween(NEAREST, FARTHEST), random.nextDoubleBetween(0, 2 * Math.PI));
  } while (spot.distanceXY(SPINE.x, SPINE.y) < SPINE_CLEARANCE);
  return {
    spot,
    phantom: [BODY, SPINE, { x: spot.x, y: spot.y, radius: SPOT_RADIUS, attenuation: SPOT_CONTRAST }],
  };
}
