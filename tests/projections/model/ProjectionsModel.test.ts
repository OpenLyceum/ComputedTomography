import { Vector2 } from "scenerystack/dot";
import { beforeEach, describe, expect, it } from "vitest";
import {
  ANGLE_RANGE,
  ANGLE_STEP,
  CASE_RANGE,
  MARKER_GRID,
  ROD_TOLERANCE,
} from "../../../src/ComputedTomographyConstants.js";
import { detectorPosition } from "../../../src/common/model/phantom.js";
import { createHiddenRod } from "../../../src/projections/model/hiddenRod.js";
import { ProjectionsModel, VIEW_COUNT } from "../../../src/projections/model/ProjectionsModel.js";

describe("ProjectionsModel", () => {
  let model: ProjectionsModel;
  beforeEach(() => {
    model = new ProjectionsModel();
  });

  const verdictAt = (position: Vector2) => {
    model.markerProperty.value = position;
    model.checkMarker();
    return model.verdictProperty.value?.kind;
  };
  const recordedCount = () => model.recordedProperty.value.filter(Boolean).length;

  it("has its strongest ray through the rod, in every case and view", () => {
    for (let caseNumber = CASE_RANGE.min; caseNumber <= CASE_RANGE.max; caseNumber++) {
      model.caseProperty.value = caseNumber;
      const { rod } = createHiddenRod(caseNumber);
      for (let angle = ANGLE_RANGE.min; angle <= ANGLE_RANGE.max; angle += ANGLE_STEP) {
        model.angleProperty.value = angle;
        expect(Math.abs(model.strongestPositionProperty.value - detectorPosition(rod.x, rod.y, angle))).toBeLessThan(
          0.4,
        );
      }
    }
  });

  it("records every view that the sweep passes", () => {
    expect(VIEW_COUNT).toBe(60);
    model.angleProperty.value = 30;
    expect(recordedCount()).toBe(11);
    model.angleProperty.value = 15;
    expect(recordedCount()).toBe(11);
    model.scanAll();
    expect(recordedCount()).toBe(VIEW_COUNT);
  });

  it("cannot place the rod from one view", () => {
    const { rod } = model.hiddenRodProperty.value;
    expect(verdictAt(rod)).toBe("ambiguous");
    expect(verdictAt(new Vector2(rod.x, rod.y > 0 ? rod.y - 4 : rod.y + 4))).toBe("ambiguous");
  });

  it("withdraws an ambiguous verdict when another view arrives", () => {
    verdictAt(model.hiddenRodProperty.value.rod);
    model.angleProperty.value = 90;
    expect(model.verdictProperty.value).toBeNull();
    expect(verdictAt(model.hiddenRodProperty.value.rod)).toBe("found");
    expect(model.isInsideShownProperty.value).toBe(true);
  });

  it("names the view that a wrong marker misses most", () => {
    const { rod } = model.hiddenRodProperty.value;
    model.scanAll();
    expect(verdictAt(rod.plusXY(0, -2))).toBe("mismatch");
    const verdict = model.verdictProperty.value;
    expect(verdict?.kind === "mismatch" && verdict.angle).toBe(90);
  });

  it("can be solved from the marker's grid", () => {
    expect((MARKER_GRID / 2) * Math.SQRT2).toBeLessThan(ROD_TOLERANCE);
  });

  it("starts a new case from one view", () => {
    model.scanAll();
    model.markerProperty.value = new Vector2(1, 1);
    model.caseProperty.value = 2;
    expect(recordedCount()).toBe(1);
    expect(model.angleProperty.value).toBe(0);
    expect(model.markerProperty.value.equals(Vector2.ZERO)).toBe(true);
  });
});
