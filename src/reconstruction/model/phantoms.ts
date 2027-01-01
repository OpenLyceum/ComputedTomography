/**
 * phantoms.ts
 *
 * The objects offered on the Reconstruction screen. Lengths in cm, attenuation in cm⁻¹.
 */

import type { Phantom } from "../../common/model/phantom.js";

const BODY = { x: 0, y: 0, radius: 8.5, attenuation: 0.2 } as const;

export const PHANTOMS = {
  /** One dense rod in air: the image of a single point-like object. */
  rod: [{ x: 3, y: 2, radius: 0.8, attenuation: 0.5 }],
  /** A chest-like slice: two lungs, a spine, and a slightly denser heart. */
  chest: [
    BODY,
    { x: -4.2, y: 1, radius: 2.8, attenuation: -0.15 },
    { x: 4.2, y: 1, radius: 2.8, attenuation: -0.15 },
    { x: 0, y: -5, radius: 1.4, attenuation: 0.3 },
    { x: 0, y: 3.2, radius: 1.3, attenuation: 0.05 },
  ],
  /** Two very dense pins in soft tissue. */
  pins: [BODY, { x: -4, y: -1, radius: 0.7, attenuation: 0.4 }, { x: 4, y: 2, radius: 0.7, attenuation: 0.4 }],
} as const satisfies Record<string, Phantom>;

export type PhantomName = keyof typeof PHANTOMS;
