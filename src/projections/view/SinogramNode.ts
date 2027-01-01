/**
 * SinogramNode.ts
 *
 * Every recorded view as a column of gray, with the present angle and the trace
 * that an object at the marker would leave.
 */

import { Multilink } from "scenerystack/axon";
import { Range, Vector2 } from "scenerystack/dot";
import ComputedTomographyColors from "../../ComputedTomographyColors.js";
import { ANGLE_RANGE, ANGLE_STEP } from "../../ComputedTomographyConstants.js";
import { detectorPosition, rayAttenuation } from "../../common/model/phantom.js";
import { cellCenter, FIELD_RADIUS, GRID_SIZE } from "../../common/model/tomography.js";
import { GraphNode } from "../../common/view/GraphNode.js";
import { GrayImageNode } from "../../common/view/GrayImageNode.js";
import { StringManager } from "../../i18n/StringManager.js";
import { type ProjectionsModel, VIEW_COUNT } from "../model/ProjectionsModel.js";

/** Reading drawn white: about the most that any ray meets. */
const WHITE_READING = 1.2;

export class SinogramNode extends GraphNode {
  public constructor(model: ProjectionsModel, width: number, height: number) {
    const strings = StringManager.getInstance().getProjectionsStrings();
    super({
      width,
      height,
      title: strings.sinogramTitleStringProperty,
      xAxisTitle: strings.angleAxisStringProperty,
      xRange: new Range(ANGLE_RANGE.min - ANGLE_STEP / 2, ANGLE_RANGE.max + ANGLE_STEP / 2),
      xTickSpacing: 30,
      xDecimalPlaces: 0,
      yRange: new Range(-FIELD_RADIUS, FIELD_RADIUS),
      yTickSpacing: 5,
      yDecimalPlaces: 0,
    });
    const image = this.addContent(
      new GrayImageNode({
        width: this.chartTransform.viewWidth,
        height: this.chartTransform.viewHeight,
        columns: VIEW_COUNT,
        rows: GRID_SIZE,
        blackLevel: 0,
        whiteLevel: WHITE_READING,
        isSmooth: false,
      }),
    );
    const angleLine = this.addCurve(ComputedTomographyColors.beamColorProperty, 2);
    const traceHalo = this.addCurve(ComputedTomographyColors.markerHaloColorProperty, 5);
    const trace = this.addCurve(ComputedTomographyColors.markerColorProperty, 2.5);

    Multilink.multilink([model.hiddenRodProperty, model.recordedProperty], ({ phantom }, recorded) => {
      image.setValues(
        Array.from({ length: VIEW_COUNT * GRID_SIZE }, (_, i) => {
          const view = i % VIEW_COUNT;
          // The top row is the greatest detector position.
          return recorded[view]
            ? rayAttenuation(phantom, view * ANGLE_STEP, -cellCenter(Math.floor(i / VIEW_COUNT)))
            : Number.NaN;
        }),
      );
    });
    model.angleProperty.link((angle) => {
      angleLine.setDataSet([new Vector2(angle, -FIELD_RADIUS), new Vector2(angle, FIELD_RADIUS)]);
    });
    model.markerProperty.link(({ x, y }) => {
      const points = Array.from(
        { length: VIEW_COUNT },
        (_, view) => new Vector2(view * ANGLE_STEP, detectorPosition(x, y, view * ANGLE_STEP)),
      );
      trace.setDataSet(points);
      traceHalo.setDataSet(points);
    });
    model.showMarkerTraceProperty.link((isShown) => {
      trace.visible = isShown;
      traceHalo.visible = isShown;
    });
  }
}
