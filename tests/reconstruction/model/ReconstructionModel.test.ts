import { describe, expect, it } from "vitest";
import { PHANTOMS, type PhantomName } from "../../../src/reconstruction/model/phantoms.js";
import { diagnose, ReconstructionModel } from "../../../src/reconstruction/model/ReconstructionModel.js";

describe("diagnose", () => {
  it("gives the expected remedy in clear cases, for every object", () => {
    for (const name of Object.keys(PHANTOMS) as PhantomName[]) {
      expect(diagnose(name, 180, 180).correct).toEqual(["neither"]);
      expect(diagnose(name, 12, 180).correct).toEqual(["moreViews"]);
      expect(diagnose(name, 180, 90).correct).toEqual(["widerRange"]);
    }
  });

  it("puts missing angles before missing views when both are wrong", () => {
    expect(diagnose("chest", 12, 90).correct).toEqual(["widerRange"]);
  });
});

describe("ReconstructionModel", () => {
  it("scales the ordinary image to its brightest pixel", () => {
    const model = new ReconstructionModel();
    expect(Math.max(...model.ordinaryImageProperty.value)).toBeCloseTo(1, 6);
  });

  it("diagnoses only on request, and withdraws the verdict when the scan changes", () => {
    const model = new ReconstructionModel();
    expect(model.diagnosisProperty.value).toBeNull();
    model.prediction.submit();
    expect(model.diagnosisProperty.value?.correct).toEqual(["moreViews"]);
    model.lineHeightProperty.value = 0;
    expect(model.diagnosisProperty.value).not.toBeNull();
    model.coverageProperty.value = 90;
    expect(model.diagnosisProperty.value).toBeNull();
  });
});
