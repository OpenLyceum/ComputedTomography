/**
 * AttenuationModel.ts
 *
 * A narrow beam through three layers. Each layer multiplies the intensity by
 * exp(−μx), so the logarithm of I₀/I is a sum with one term per layer.
 */

import { BooleanProperty, DerivedProperty, NumberProperty, Property, type TReadOnlyProperty } from "scenerystack/axon";
import type { TModel } from "scenerystack/joist";
import {
  BONE_ATTENUATION,
  BONE_THICKNESS_DEFAULT,
  BONE_THICKNESS_RANGE,
  LUNG_ATTENUATION,
  LUNG_THICKNESS_DEFAULT,
  LUNG_THICKNESS_RANGE,
  SOFT_TISSUE_ATTENUATION,
  SOFT_TISSUE_THICKNESS_DEFAULT,
  SOFT_TISSUE_THICKNESS_RANGE,
} from "../../ComputedTomographyConstants.js";
import { ChoiceCheck } from "../../common/model/ChoiceCheck.js";

export const MATERIALS = ["lung", "softTissue", "bone"] as const;
export type Material = (typeof MATERIALS)[number];

/** Attenuation coefficient of each material (cm⁻¹). */
export const COEFFICIENTS: Readonly<Record<Material, number>> = {
  lung: LUNG_ATTENUATION,
  softTissue: SOFT_TISSUE_ATTENUATION,
  bone: BONE_ATTENUATION,
};

export type Layer = {
  readonly material: Material;
  /** Distance from the front of the stack to the near side of the layer (cm). */
  readonly start: number;
  readonly thickness: number;
  /** Sum of μx over the layers in front. */
  readonly sumBefore: number;
  /** This layer's μx. */
  readonly contribution: number;
};

/** What the transmitted fraction T becomes when every layer is made twice as thick. */
export type DoublingPrediction = "half" | "squared" | "same";

export type GraphQuantity = "fraction" | "sum";

export class AttenuationModel implements TModel {
  public readonly thicknessProperties: Readonly<Record<Material, NumberProperty>> = {
    lung: new NumberProperty(LUNG_THICKNESS_DEFAULT, { range: LUNG_THICKNESS_RANGE }),
    softTissue: new NumberProperty(SOFT_TISSUE_THICKNESS_DEFAULT, { range: SOFT_TISSUE_THICKNESS_RANGE }),
    bone: new NumberProperty(BONE_THICKNESS_DEFAULT, { range: BONE_THICKNESS_RANGE }),
  };

  /** Whether the beam meets the bone first. */
  public readonly isReversedProperty = new BooleanProperty(false);

  public readonly graphQuantityProperty = new Property<GraphQuantity>("fraction");

  /** The layers in the order the beam meets them. */
  public readonly layersProperty: TReadOnlyProperty<readonly Layer[]>;

  /** ln(I₀/I) behind all the layers. */
  public readonly sumProperty: TReadOnlyProperty<number>;

  /** I/I₀ behind all the layers. */
  public readonly fractionProperty: TReadOnlyProperty<number>;

  public readonly prediction = new ChoiceCheck<DoublingPrediction>("half");

  public constructor() {
    const { lung, softTissue, bone } = this.thicknessProperties;
    this.layersProperty = new DerivedProperty(
      [lung, softTissue, bone, this.isReversedProperty],
      (lungThickness, softTissueThickness, boneThickness, isReversed) => {
        const thicknesses = { lung: lungThickness, softTissue: softTissueThickness, bone: boneThickness };
        const order = isReversed ? MATERIALS.toReversed() : MATERIALS;
        let start = 0;
        let sumBefore = 0;
        return order.map((material) => {
          const thickness = thicknesses[material];
          const layer = { material, start, thickness, sumBefore, contribution: COEFFICIENTS[material] * thickness };
          start += thickness;
          sumBefore += layer.contribution;
          return layer;
        });
      },
    );
    this.sumProperty = new DerivedProperty([this.layersProperty], (layers) =>
      layers.reduce((sum, layer) => sum + layer.contribution, 0),
    );
    this.fractionProperty = new DerivedProperty([this.sumProperty], (sum) => Math.exp(-sum));

    // The order of the layers does not change the answer, so reversing them keeps the verdict.
    const clearPrediction = () => this.prediction.clear();
    for (const material of MATERIALS) {
      this.thicknessProperties[material].lazyLink(clearPrediction);
    }
  }

  /** Whether an answer about doubling is right. With nothing in the beam, T stays 1, which is also 1². */
  public isCorrect(answer: DoublingPrediction): boolean {
    return answer === "squared" || (answer === "same" && this.sumProperty.value === 0);
  }

  public reset(): void {
    for (const material of MATERIALS) {
      this.thicknessProperties[material].reset();
    }
    this.isReversedProperty.reset();
    this.graphQuantityProperty.reset();
    this.prediction.reset();
  }

  public dispose(): void {
    this.prediction.dispose();
    this.fractionProperty.dispose();
    this.sumProperty.dispose();
    this.layersProperty.dispose();
    this.graphQuantityProperty.dispose();
    this.isReversedProperty.dispose();
    for (const material of MATERIALS) {
      this.thicknessProperties[material].dispose();
    }
  }
}
