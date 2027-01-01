import { Random } from "scenerystack/dot";
import { describe, expect, it } from "vitest";
import { detectorPosition, type Phantom, rayAttenuation } from "../../../src/common/model/phantom.js";
import { addPhotonNoise } from "../../../src/common/model/photonNoise.js";
import {
  cellCenter,
  cellIndex,
  circleStatistics,
  GRID_SIZE,
  rasterize,
  reconstructFiltered,
  reconstructOrdinary,
  scanPhantom,
} from "../../../src/common/model/tomography.js";

const BODY = { x: 0, y: 0, radius: 8.5, attenuation: 0.2 };
/** Off center by different amounts in x and y, so a mirrored or turned image cannot pass. */
const OFF_CENTER: Phantom = [BODY, { x: 4, y: -2.5, radius: 1, attenuation: 0.3 }];

describe("rayAttenuation", () => {
  it("is μ times the chord through a disc", () => {
    expect(rayAttenuation([BODY], 35, 0)).toBeCloseTo(0.2 * 17, 10);
    expect(rayAttenuation([BODY], 35, 4)).toBeCloseTo(0.2 * 2 * Math.sqrt(8.5 ** 2 - 16), 10);
    expect(rayAttenuation([BODY], 35, 9)).toBe(0);
  });

  it("follows s = x cos θ + y sin θ", () => {
    const rod: Phantom = [{ x: 4, y: -2.5, radius: 0.5, attenuation: 1 }];
    expect(detectorPosition(4, -2.5, 0)).toBeCloseTo(4, 10);
    expect(detectorPosition(4, -2.5, 90)).toBeCloseTo(-2.5, 10);
    for (const angle of [0, 30, 90, 141]) {
      expect(rayAttenuation(rod, angle, detectorPosition(4, -2.5, angle))).toBeCloseTo(1, 10);
    }
  });
});

describe("filtered backprojection", () => {
  const image = reconstructFiltered(scanPhantom(OFF_CENTER, 180, 180));

  it("recovers μ inside, in a small disc, and outside", () => {
    expect(circleStatistics(image, -3, 3, 1.5).mean).toBeCloseTo(0.2, 2);
    expect(circleStatistics(image, 4, -2.5, 0.6).mean).toBeCloseTo(0.5, 1);
    expect(Math.abs(circleStatistics(image, 6.8, 6.8, 0.3).mean)).toBeLessThan(0.01);
  });

  it("puts a disc at its own place, with y up", () => {
    const brightest = image.indexOf(Math.max(...image));
    expect(
      Math.hypot(cellCenter(brightest % GRID_SIZE) - 4, -cellCenter(Math.floor(brightest / GRID_SIZE)) + 2.5),
    ).toBeLessThan(1.1);
    const object = rasterize(OFF_CENTER);
    expect(object[cellIndex(2.5) * GRID_SIZE + cellIndex(4)]).toBeCloseTo(0.5, 6);
  });
});

describe("ordinary backprojection", () => {
  it("peaks on a rod but spreads around it, where the filtered image does not", () => {
    const scan = scanPhantom([{ x: 3, y: 2, radius: 0.8, attenuation: 0.5 }], 180, 180);
    const halo = (image: Float32Array) =>
      circleStatistics(image, 3, 4.5, 0.4).mean / circleStatistics(image, 3, 2, 0.4).mean;
    expect(halo(reconstructOrdinary(scan))).toBeGreaterThan(0.15);
    expect(Math.abs(halo(reconstructFiltered(scan)))).toBeLessThan(0.02);
  });
});

describe("addPhotonNoise", () => {
  const ideal = scanPhantom([], 60, 180);
  const spread = (photons: number, electronicNoise: number) => {
    const { readings } = addPhotonNoise(ideal, photons, electronicNoise, new Random({ seed: 0.3 }));
    const mean = readings.reduce((sum, value) => sum + value, 0) / readings.length;
    return Math.sqrt(readings.reduce((sum, value) => sum + (value - mean) ** 2, 0) / readings.length);
  };

  it("spreads readings by 1/√N, for small and large counts", () => {
    expect(spread(50, 0) * Math.sqrt(50)).toBeCloseTo(1, 1);
    expect(spread(10_000, 0) * Math.sqrt(10_000)).toBeCloseTo(1, 1);
  });

  it("adds electronic noise in quadrature", () => {
    expect(spread(10_000, 100) * Math.sqrt(10_000)).toBeCloseTo(Math.SQRT2, 1);
  });

  it("keeps every reading finite when almost nothing is counted", () => {
    const dark = addPhotonNoise(scanPhantom([{ ...BODY, attenuation: 2 }], 6, 180), 100, 40, new Random({ seed: 0.3 }));
    expect(dark.readings.every(Number.isFinite)).toBe(true);
  });
});
