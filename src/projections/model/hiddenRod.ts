/**
 * hiddenRod.ts
 *
 * A foam cylinder that hides a dense rod and a wider, less dense plug. A case
 * number always gives the same object, so a class can discuss the same case.
 */

import { Random, Vector2 } from "scenerystack/dot";
import type { Disc, Phantom } from "../../common/model/phantom.js";

/** Foam: a faint background (cm, cm⁻¹). */
export const FOAM: Disc = { x: 0, y: 0, radius: 8.5, attenuation: 0.03 };
const ROD = { radius: 0.7, attenuation: 0.5 } as const;
const PLUG = { radius: 1.6, attenuation: 0.09 } as const;

/** Distance of the rod and the plug from the center (cm). */
const NEAREST = 2.5;
const FARTHEST = 6;

export type HiddenRod = { readonly phantom: Phantom; readonly rod: Vector2 };

export function createHiddenRod(caseNumber: number): HiddenRod {
  const random = new Random({ seed: caseNumber / 1000 });
  const direction = random.nextDoubleBetween(0, 2 * Math.PI);
  const rod = Vector2.createPolar(random.nextDoubleBetween(NEAREST, FARTHEST), direction);
  // At least a quarter turn away, so the two never overlap.
  const plug = Vector2.createPolar(
    random.nextDoubleBetween(NEAREST, FARTHEST),
    direction + random.nextDoubleBetween(Math.PI / 2, (3 * Math.PI) / 2),
  );
  return { rod, phantom: [FOAM, { x: plug.x, y: plug.y, ...PLUG }, { x: rod.x, y: rod.y, ...ROD }] };
}
