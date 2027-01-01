/**
 * photonNoise.ts
 *
 * Turns an ideal scan into one made with a limited number of photons.
 */

import { type Random, roundSymmetric } from "scenerystack/dot";
import type { Scan } from "./tomography.js";

/** Above this mean, a rounded normal number is indistinguishable from a Poisson number here. */
const LARGEST_POISSON_MEAN = 60;

/** A Poisson-distributed count with this mean. */
function countPhotons(mean: number, random: Random): number {
  if (mean > LARGEST_POISSON_MEAN) {
    return Math.max(0, roundSymmetric(mean + Math.sqrt(mean) * random.nextGaussian()));
  }
  // Knuth's method: multiply uniform numbers until the product falls below e^-mean.
  const limit = Math.exp(-mean);
  let count = -1;
  let product = 1;
  do {
    product *= random.nextDouble();
    count++;
  } while (product > limit);
  return count;
}

/**
 * @param photonsPerRay - photons sent along each ray of each view
 * @param electronicNoise - standard deviation added to every reading by the electronics (photons)
 */
export function addPhotonNoise(scan: Scan, photonsPerRay: number, electronicNoise: number, random: Random): Scan {
  const readings = scan.readings.map((reading) => {
    const count = countPhotons(photonsPerRay * Math.exp(-reading), random) + electronicNoise * random.nextGaussian();
    // A ray with nothing counted has no logarithm, so it is treated as one photon.
    return Math.log(photonsPerRay / Math.max(1, count));
  });
  return { ...scan, readings };
}
