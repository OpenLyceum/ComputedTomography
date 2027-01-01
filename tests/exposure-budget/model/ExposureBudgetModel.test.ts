import { Vector2 } from "scenerystack/dot";
import { beforeEach, describe, expect, it } from "vitest";
import {
  CASE_RANGE,
  MARKER_GRID,
  MARKER_REACH,
  PROBE_RADIUS,
  SPOT_TOLERANCE,
} from "../../../src/ComputedTomographyConstants.js";
import { circleStatistics } from "../../../src/common/model/tomography.js";
import { ExposureBudgetModel } from "../../../src/exposure-budget/model/ExposureBudgetModel.js";
import { createHiddenSpot, SPINE } from "../../../src/exposure-budget/model/hiddenSpot.js";

describe("ExposureBudgetModel", () => {
  let model: ExposureBudgetModel;
  beforeEach(() => {
    model = new ExposureBudgetModel();
  });

  /** Mean grain of several scans, to average out luck. */
  const grain = (viewCount: number, hasElectronicNoise: boolean) => {
    model.viewCountProperty.value = viewCount;
    model.hasElectronicNoiseProperty.value = hasElectronicNoise;
    return Array.from({ length: 5 }, () => model.scan().grain).reduce((sum, value) => sum + value, 0) / 5;
  };

  it("loses nothing to extra views when only photons add noise", () => {
    const [few, some, many] = [grain(6, false), grain(30, false), grain(180, false)];
    expect(few).toBeGreaterThan(1.5 * some);
    expect(many).toBeLessThan(1.1 * some);
  });

  it("has a best number of views once the electronics add noise", () => {
    const [few, some, many] = [grain(6, true), grain(30, true), grain(180, true)];
    expect(few).toBeGreaterThan(1.3 * some);
    expect(many).toBeGreaterThan(1.5 * some);
  });

  it("lets every case be solved with the marker's average", () => {
    for (let caseNumber = CASE_RANGE.min; caseNumber <= CASE_RANGE.max; caseNumber++) {
      model.caseProperty.value = caseNumber;
      model.viewCountProperty.value = 60;
      model.scan();
      const image = model.imageProperty.value as Float32Array;
      let best = { mean: 0, place: Vector2.ZERO };
      for (let x = -MARKER_REACH; x <= MARKER_REACH; x += 2 * MARKER_GRID) {
        for (let y = -MARKER_REACH; y <= MARKER_REACH; y += 2 * MARKER_GRID) {
          const isClear =
            Math.hypot(x, y) <= 7 && Math.hypot(x - SPINE.x, y - SPINE.y) > SPINE.radius + PROBE_RADIUS + 0.3;
          const { mean } = isClear ? circleStatistics(image, x, y, PROBE_RADIUS) : { mean: 0 };
          if (mean > best.mean) {
            best = { mean, place: new Vector2(x, y) };
          }
        }
      }
      expect(best.place.distance(createHiddenSpot(caseNumber).spot), `case ${caseNumber}`).toBeLessThanOrEqual(
        SPOT_TOLERANCE,
      );
    }
  });

  it("repeats a scan only after a fresh start", () => {
    const first = model.scan().grain;
    expect(model.scan().grain).not.toBe(first);
    model.reset();
    expect(model.scan().grain).toBe(first);
  });

  it("asks for a scan before judging, then judges the marker", () => {
    const { spot } = model.hiddenSpotProperty.value;
    model.markerProperty.value = spot;
    model.checkMarker();
    expect(model.verdictProperty.value).toBe("noScan");
    model.scan();
    expect(model.verdictProperty.value).toBeNull();
    model.checkMarker();
    expect(model.verdictProperty.value).toBe("found");
    model.markerProperty.value = spot.plusXY(0, -2);
    model.checkMarker();
    expect(model.verdictProperty.value).toBe("missed");
  });
});
