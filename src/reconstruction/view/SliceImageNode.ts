/**
 * SliceImageNode.ts
 *
 * One image of the slice with a title, a note on its gray scale, and the line
 * along which the images are compared.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { Line, Node, Rectangle } from "scenerystack/scenery";
import ComputedTomographyColors from "../../ComputedTomographyColors.js";
import { FONTS, TITLE_HEIGHT } from "../../ComputedTomographyConstants.js";
import { FIELD_RADIUS, GRID_SIZE } from "../../common/model/tomography.js";
import { createSliceTransform } from "../../common/view/createSliceTransform.js";
import { createText } from "../../common/view/createText.js";
import { GrayImageNode } from "../../common/view/GrayImageNode.js";

export type SliceImageOptions = {
  size: number;
  title: TReadOnlyProperty<string>;
  note: TReadOnlyProperty<string>;
  /** Color of this image's title, the same as its curve in the graph. */
  color: typeof ComputedTomographyColors.objectCurveColorProperty;
  imageProperty: TReadOnlyProperty<Float32Array>;
  whiteLevel: number;
  lineHeightProperty: TReadOnlyProperty<number>;
};

export class SliceImageNode extends Node {
  public constructor(options: SliceImageOptions) {
    const { size } = options;
    const transform = createSliceTransform(size, size / (2 * FIELD_RADIUS));
    const image = new GrayImageNode({
      width: size,
      height: size,
      columns: GRID_SIZE,
      rows: GRID_SIZE,
      blackLevel: 0,
      whiteLevel: options.whiteLevel,
      isSmooth: true,
    });
    // The pale band keeps the line visible where the image is black or the same color.
    const line = new Node({
      children: [
        new Line(0, 0, size, 0, {
          stroke: ComputedTomographyColors.imageLightColorProperty,
          lineWidth: 4,
          opacity: 0.4,
        }),
        new Line(0, 0, size, 0, { stroke: options.color, lineWidth: 1.5, lineDash: [7, 5] }),
      ],
    });
    super({
      children: [
        createText(options.title, size, { font: FONTS.TITLE, fill: options.color, top: 0 }),
        new Node({
          y: TITLE_HEIGHT,
          children: [
            image,
            line,
            new Rectangle(0, 0, size, size, { stroke: ComputedTomographyColors.graphAxisColorProperty }),
          ],
        }),
        createText(options.note, size, { font: FONTS.SMALL, top: TITLE_HEIGHT + size + 4 }),
      ],
    });
    options.imageProperty.link((values) => image.setValues(values));
    options.lineHeightProperty.link((height) => {
      line.y = transform.modelToViewY(height);
    });
  }
}
