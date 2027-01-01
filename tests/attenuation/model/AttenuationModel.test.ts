import { beforeEach, describe, expect, it } from "vitest";
import { AttenuationModel, MATERIALS } from "../../../src/attenuation/model/AttenuationModel.js";

describe("AttenuationModel", () => {
  let model: AttenuationModel;
  beforeEach(() => {
    model = new AttenuationModel();
  });

  it("adds μx over the layers and multiplies their transmitted fractions", () => {
    expect(model.sumProperty.value).toBeCloseTo(6 * 0.05 + 5 * 0.2 + 1 * 0.5, 10);
    const product = model.layersProperty.value.reduce((fraction, layer) => fraction * Math.exp(-layer.contribution), 1);
    expect(model.fractionProperty.value).toBeCloseTo(product, 10);
  });

  it("transmits the same fraction in either order", () => {
    const before = model.sumProperty.value;
    model.isReversedProperty.value = true;
    expect(model.layersProperty.value[0]?.material).toBe("bone");
    expect(model.sumProperty.value).toBeCloseTo(before, 10);
  });

  it("squares the fraction when every layer doubles", () => {
    const fraction = model.fractionProperty.value;
    for (const [material, thickness] of [
      ["lung", 3],
      ["softTissue", 2.5],
      ["bone", 0.5],
    ] as const) {
      model.thicknessProperties[material].value = thickness;
    }
    expect(model.fractionProperty.value ** 2).toBeCloseTo(fraction, 10);
    expect(model.isCorrect("squared")).toBe(true);
    expect(model.isCorrect("same")).toBe(false);
  });

  it("accepts two answers with nothing in the beam", () => {
    for (const material of MATERIALS) {
      model.thicknessProperties[material].value = 0;
    }
    expect(model.fractionProperty.value).toBe(1);
    expect(model.isCorrect("squared")).toBe(true);
    expect(model.isCorrect("same")).toBe(true);
    expect(model.isCorrect("half")).toBe(false);
  });

  it("withdraws a verdict for a new thickness, but not for a new order", () => {
    model.prediction.submit();
    model.isReversedProperty.value = true;
    expect(model.prediction.submittedProperty.value).toBe("half");
    model.thicknessProperties.bone.value = 2;
    expect(model.prediction.submittedProperty.value).toBeNull();
  });
});
