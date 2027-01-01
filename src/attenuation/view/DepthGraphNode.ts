/**
 * DepthGraphNode.ts
 *
 * The fraction of photons left, or the running sum of μx, against depth. The
 * layers are shown as bands, lined up with the layers in the beam above.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { Range, Vector2 } from "scenerystack/dot";
import { Node, Rectangle } from "scenerystack/scenery";
import ComputedTomographyColors from "../../ComputedTomographyColors.js";
import { GraphNode } from "../../common/view/GraphNode.js";
import { StringManager } from "../../i18n/StringManager.js";
import { type AttenuationModel, COEFFICIENTS, type GraphQuantity, type Layer } from "../model/AttenuationModel.js";
import { materialColorProperty } from "./materialColors.js";

/** Greatest total depth of the layers (cm). */
export const DEPTH_RANGE = new Range(0, 20);
const BAND_OPACITY = 0.45;
const POINTS_PER_LAYER = 24;

const Y_AXES = {
  fraction: { yRange: new Range(0, 1.04), yTickSpacing: 0.25, yDecimalPlaces: 2 },
  sum: { yRange: new Range(0, 4.2), yTickSpacing: 1, yDecimalPlaces: 0 },
} as const;

export class DepthGraphNode extends GraphNode {
  public constructor(
    model: AttenuationModel,
    quantity: GraphQuantity,
    title: TReadOnlyProperty<string>,
    width: number,
    height: number,
  ) {
    super({
      width,
      height,
      title,
      xAxisTitle: StringManager.getInstance().getAttenuationStrings().depthAxisStringProperty,
      xRange: DEPTH_RANGE,
      xTickSpacing: 5,
      xDecimalPlaces: 0,
      ...Y_AXES[quantity],
    });
    const bands = this.addContent(new Node());
    const curve = this.addCurve(ComputedTomographyColors.beamColorProperty, 3);
    const toHeight = (sum: number) => (quantity === "sum" ? sum : Math.exp(-sum));
    const pointsIn = ({ material, start, thickness, sumBefore }: Layer) =>
      Array.from({ length: POINTS_PER_LAYER + 1 }, (_, i) => {
        const depth = (i / POINTS_PER_LAYER) * thickness;
        return new Vector2(start + depth, toHeight(sumBefore + COEFFICIENTS[material] * depth));
      });
    model.layersProperty.link((layers) => {
      for (const band of bands.children) {
        band.dispose();
      }
      bands.children = layers.map(
        ({ material, start, thickness }) =>
          new Rectangle(
            this.chartTransform.modelToViewX(start),
            0,
            this.chartTransform.modelToViewDeltaX(thickness),
            this.chartTransform.viewHeight,
            { fill: materialColorProperty(material), opacity: BAND_OPACITY },
          ),
      );
      const sum = layers.reduce((total, { contribution }) => total + contribution, 0);
      curve.setDataSet([...layers.flatMap(pointsIn), new Vector2(DEPTH_RANGE.max, toHeight(sum))]);
    });
    model.graphQuantityProperty.link((shown) => {
      this.visible = shown === quantity;
    });
  }
}
