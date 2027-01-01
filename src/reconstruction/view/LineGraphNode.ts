/**
 * LineGraphNode.ts
 *
 * μ along the chosen line in the object and in both images.
 */

import { Multilink, type TReadOnlyProperty } from "scenerystack/axon";
import { Range, Vector2 } from "scenerystack/dot";
import ComputedTomographyColors from "../../ComputedTomographyColors.js";
import { IMAGE_WHITE_LEVEL } from "../../ComputedTomographyConstants.js";
import { cellCenter, FIELD_RADIUS, rowAt } from "../../common/model/tomography.js";
import { GraphNode } from "../../common/view/GraphNode.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { ReconstructionModel } from "../model/ReconstructionModel.js";

export class LineGraphNode extends GraphNode {
  public constructor(model: ReconstructionModel, width: number, height: number) {
    const strings = StringManager.getInstance().getReconstructionStrings();
    super({
      width,
      height,
      title: strings.lineGraphTitleStringProperty,
      xAxisTitle: strings.lineAxisStringProperty,
      xRange: new Range(-FIELD_RADIUS, FIELD_RADIUS),
      xTickSpacing: 5,
      xDecimalPlaces: 0,
      yRange: new Range(-0.15, 0.7),
      yTickSpacing: 0.2,
      yDecimalPlaces: 1,
    });
    const addImageCurve = (
      imageProperty: TReadOnlyProperty<Float32Array>,
      color: typeof ComputedTomographyColors.objectCurveColorProperty,
      lineWidth: number,
      scale: number,
    ) => {
      const curve = this.addCurve(color, lineWidth);
      Multilink.multilink([imageProperty, model.lineHeightProperty], (image, lineHeight) => {
        curve.setDataSet(Array.from(rowAt(image, lineHeight), (value, i) => new Vector2(cellCenter(i), scale * value)));
      });
    };
    addImageCurve(model.objectImageProperty, ComputedTomographyColors.objectCurveColorProperty, 1.5, 1);
    // The brightest pixel of the ordinary image is drawn as high as white is in the other two.
    addImageCurve(
      model.ordinaryImageProperty,
      ComputedTomographyColors.ordinaryCurveColorProperty,
      2,
      IMAGE_WHITE_LEVEL,
    );
    addImageCurve(model.filteredImageProperty, ComputedTomographyColors.filteredCurveColorProperty, 2, 1);
  }
}
