/**
 * tomography.ts
 *
 * Parallel-beam scans, the ramp filter, and backprojection onto a square grid.
 *
 * A scan is a row of detector readings for each view. Images are row-major, with
 * row 0 at the top (greatest y), like a canvas.
 */

import { clamp } from "scenerystack/dot";
import { attenuationAt, type Phantom, rayAttenuation, toRadians } from "./phantom.js";

/** Half the width of the square region that is scanned and imaged (cm). */
export const FIELD_RADIUS = 10;
/** Detector readings in each view, and pixels along each side of an image. */
export const GRID_SIZE = 128;
/** Width of a detector element and of a pixel (cm). */
const CELL_SIZE = (2 * FIELD_RADIUS) / GRID_SIZE;

export type Scan = {
  /** View angles (degrees). */
  readonly angles: readonly number[];
  /** Range of angles the views represent (degrees). */
  readonly coverage: number;
  /** ln(I₀/I) for every ray, one row of GRID_SIZE readings per view. */
  readonly readings: Float32Array;
};

/** Center of a detector element, or of a pixel column (cm). */
export function cellCenter(index: number): number {
  return (index + 0.5) * CELL_SIZE - FIELD_RADIUS;
}

/** Index of the cell that holds a coordinate, kept on the grid. @internal */
export function cellIndex(coordinate: number): number {
  return clamp(Math.floor((coordinate + FIELD_RADIUS) / CELL_SIZE), 0, GRID_SIZE - 1);
}

/** Evenly spaced view angles that start at 0°. */
function viewAngles(viewCount: number, coverage: number): number[] {
  return Array.from({ length: viewCount }, (_, k) => (k * coverage) / viewCount);
}

/** An ideal scan, with no noise. */
export function scanPhantom(phantom: Phantom, viewCount: number, coverage: number): Scan {
  const angles = viewAngles(viewCount, coverage);
  const readings = new Float32Array(viewCount * GRID_SIZE);
  angles.forEach((angle, view) => {
    for (let j = 0; j < GRID_SIZE; j++) {
      readings[view * GRID_SIZE + j] = rayAttenuation(phantom, angle, cellCenter(j));
    }
  });
  return { angles, coverage, readings };
}

/**
 * Discrete ramp filter of Ramachandran and Lakshminarayanan, as a function of the distance
 * between two detector elements. Using its exact sample values, and not a sampled |f|, keeps the average level right.
 */
function rampKernel(distance: number): number {
  if (distance === 0) {
    return 1 / (4 * CELL_SIZE * CELL_SIZE);
  }
  return distance % 2 === 0 ? 0 : -1 / (Math.PI * distance * CELL_SIZE) ** 2;
}

const RAMP_KERNEL = Float64Array.from({ length: GRID_SIZE }, (_, n) => rampKernel(n));

function applyRampFilter(readings: Float32Array): Float32Array {
  const filtered = new Float32Array(readings.length);
  for (let start = 0; start < readings.length; start += GRID_SIZE) {
    for (let i = 0; i < GRID_SIZE; i++) {
      let sum = 0;
      for (let j = 0; j < GRID_SIZE; j++) {
        sum += (readings[start + j] as number) * (RAMP_KERNEL[Math.abs(i - j)] as number);
      }
      filtered[start + i] = sum * CELL_SIZE;
    }
  }
  return filtered;
}

/** Adds up, at every pixel, the reading of the ray through it in each view (interpolated between elements). */
function backproject(angles: readonly number[], readings: Float32Array, weight: number): Float32Array {
  const image = new Float32Array(GRID_SIZE * GRID_SIZE);
  angles.forEach((angle, view) => {
    const start = view * GRID_SIZE;
    const columnStep = Math.cos(toRadians(angle));
    const sine = Math.sin(toRadians(angle));
    for (let row = 0; row < GRID_SIZE; row++) {
      const y = -cellCenter(row);
      let position = (cellCenter(0) * columnStep + y * sine + FIELD_RADIUS) / CELL_SIZE - 0.5;
      const rowStart = row * GRID_SIZE;
      for (let column = 0; column < GRID_SIZE; column++) {
        const below = Math.floor(position);
        if (below >= 0 && below < GRID_SIZE - 1) {
          const fraction = position - below;
          const reading =
            (readings[start + below] as number) * (1 - fraction) + (readings[start + below + 1] as number) * fraction;
          image[rowStart + column] = (image[rowStart + column] as number) + weight * reading;
        }
        position += columnStep;
      }
    }
  });
  return image;
}

/** Ordinary backprojection: the average over the views of the reading through each pixel; no unit. */
export function reconstructOrdinary(scan: Scan): Float32Array {
  return backproject(scan.angles, scan.readings, 1 / scan.angles.length);
}

/** Filtered backprojection: an estimate of μ at every pixel (cm⁻¹). */
export function reconstructFiltered(scan: Scan): Float32Array {
  return backproject(scan.angles, applyRampFilter(scan.readings), toRadians(scan.coverage) / scan.angles.length);
}

/** The object itself on the image grid (cm⁻¹). */
export function rasterize(phantom: Phantom): Float32Array {
  return Float32Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) =>
    attenuationAt(phantom, cellCenter(i % GRID_SIZE), -cellCenter(Math.floor(i / GRID_SIZE))),
  );
}

/** The row of pixels at a height y (cm). */
export function rowAt(image: Float32Array, y: number): Float32Array {
  const start = cellIndex(-y) * GRID_SIZE;
  return image.subarray(start, start + GRID_SIZE);
}

/** Mean and standard deviation of the pixels whose centers lie in a circle. */
export function circleStatistics(
  image: Float32Array,
  x: number,
  y: number,
  radius: number,
): { mean: number; deviation: number } {
  let count = 0;
  let sum = 0;
  let sumOfSquares = 0;
  for (let row = cellIndex(-(y + radius)); row <= cellIndex(-(y - radius)); row++) {
    for (let column = cellIndex(x - radius); column <= cellIndex(x + radius); column++) {
      if ((cellCenter(column) - x) ** 2 + (-cellCenter(row) - y) ** 2 <= radius * radius) {
        const value = image[row * GRID_SIZE + column] as number;
        count++;
        sum += value;
        sumOfSquares += value * value;
      }
    }
  }
  const mean = sum / count;
  return { mean, deviation: Math.sqrt(Math.max(0, sumOfSquares / count - mean * mean)) };
}
