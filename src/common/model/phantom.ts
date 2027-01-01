/**
 * phantom.ts
 *
 * Slices made of discs. Each disc adds its own attenuation coefficient to what
 * is under it, so the attenuation along any straight ray is an exact sum of chords.
 *
 * Lengths are in cm, attenuation coefficients μ in cm⁻¹. A view at angle θ has
 * parallel rays, and the ray at detector position s holds the points with
 * x cos θ + y sin θ = s.
 */

export type Disc = {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  /** Attenuation added inside the disc (cm⁻¹). Negative makes a less dense region. */
  readonly attenuation: number;
};

export type Phantom = readonly Disc[];

const RADIANS_PER_DEGREE = Math.PI / 180;

export function toRadians(degrees: number): number {
  return degrees * RADIANS_PER_DEGREE;
}

/** Detector position of the ray through a point, in the view at this angle (degrees). */
export function detectorPosition(x: number, y: number, angle: number): number {
  return x * Math.cos(toRadians(angle)) + y * Math.sin(toRadians(angle));
}

/** Sum of μ × length along one ray; no unit. */
export function rayAttenuation(phantom: Phantom, angle: number, position: number): number {
  let sum = 0;
  for (const disc of phantom) {
    const offset = position - detectorPosition(disc.x, disc.y, angle);
    const halfChordSquared = disc.radius * disc.radius - offset * offset;
    if (halfChordSquared > 0) {
      sum += 2 * Math.sqrt(halfChordSquared) * disc.attenuation;
    }
  }
  return sum;
}

/** Attenuation coefficient at a point (cm⁻¹). */
export function attenuationAt(phantom: Phantom, x: number, y: number): number {
  let sum = 0;
  for (const disc of phantom) {
    if ((x - disc.x) ** 2 + (y - disc.y) ** 2 <= disc.radius * disc.radius) {
      sum += disc.attenuation;
    }
  }
  return sum;
}
