/**
 * ViewProfileNode.ts
 *
 * The readings across the detector in the present view, and the position of the
 * ray through the marker.
 */

import { Range, Vector2 } from "scenerystack/dot";
import ComputedTomographyColors from "../../ComputedTomographyColors.js";
import { cellCenter, FIELD_RADIUS } from "../../common/model/tomography.js";
import { GraphNode } from "../../common/view/GraphNode.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { ProjectionsModel } from "../model/ProjectionsModel.js";

const READING_RANGE = new Range(0, 1.6);

export class ViewProfileNode extends GraphNode {
  public constructor(model: ProjectionsModel, width: number, height: number) {
    const strings = StringManager.getInstance().getProjectionsStrings();
    super({
      width,
      height,
      title: strings.viewTitleStringProperty,
      xAxisTitle: strings.positionAxisStringProperty,
      xRange: new Range(-FIELD_RADIUS, FIELD_RADIUS),
      xTickSpacing: 5,
      xDecimalPlaces: 0,
      yRange: READING_RANGE,
      yTickSpacing: 0.5,
      yDecimalPlaces: 1,
    });
    const curve = this.addCurve(ComputedTomographyColors.beamColorProperty, 2.5);
    const markerLine = this.addCurve(ComputedTomographyColors.markerColorProperty, 2, [6, 4]);
    model.readingsProperty.link((readings) => {
      curve.setDataSet(readings.map((reading, j) => new Vector2(cellCenter(j), reading)));
    });
    model.markerPositionProperty.link((position) => {
      markerLine.setDataSet([new Vector2(position, READING_RANGE.min), new Vector2(position, READING_RANGE.max)]);
    });
  }
}
