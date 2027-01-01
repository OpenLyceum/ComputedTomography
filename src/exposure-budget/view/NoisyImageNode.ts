/**
 * NoisyImageNode.ts
 *
 * The latest image, the marker, and the outline of the spot once it is found.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { Circle, Node, Rectangle } from "scenerystack/scenery";
import ComputedTomographyColors from "../../ComputedTomographyColors.js";
import { PROBE_RADIUS, SPOT_RADIUS } from "../../ComputedTomographyConstants.js";
import { FIELD_RADIUS, GRID_SIZE } from "../../common/model/tomography.js";
import { createSliceTransform } from "../../common/view/createSliceTransform.js";
import { createText } from "../../common/view/createText.js";
import { GrayImageNode } from "../../common/view/GrayImageNode.js";
import { SliceMarkerNode } from "../../common/view/SliceMarkerNode.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { ExposureBudgetModel } from "../model/ExposureBudgetModel.js";
import { describeMarker } from "./exposureDescriptions.js";

/** A narrow gray scale around soft tissue (cm⁻¹), to bring out a faint spot. */
const BLACK_LEVEL = 0.1;
const WHITE_LEVEL = 0.3;

export class NoisyImageNode extends Node {
  public readonly markerNode: Node;

  public constructor(model: ExposureBudgetModel, size: number, probeTextProperty: TReadOnlyProperty<string>) {
    super();
    const scale = size / (2 * FIELD_RADIUS);
    const transform = createSliceTransform(size, scale);
    const image = new GrayImageNode({
      width: size,
      height: size,
      columns: GRID_SIZE,
      rows: GRID_SIZE,
      blackLevel: BLACK_LEVEL,
      whiteLevel: WHITE_LEVEL,
      isSmooth: true,
    });
    const hint = createText(StringManager.getInstance().getExposureBudgetStrings().scanHintStringProperty, size * 0.8);
    hint.localBoundsProperty.link(() => {
      hint.centerX = size / 2;
      hint.centerY = size / 4;
    });
    model.imageProperty.link((values) => {
      image.setValues(values);
      hint.visible = values === null;
    });
    const spotOutline = new Circle(SPOT_RADIUS * scale, {
      stroke: ComputedTomographyColors.beamColorProperty,
      lineWidth: 3,
      lineDash: [6, 4],
    });
    model.hiddenSpotProperty.link(({ spot }) => {
      spotOutline.translation = transform.modelToViewPosition(spot);
    });
    model.verdictProperty.link((verdict) => {
      spotOutline.visible = verdict === "found";
    });
    this.markerNode = new SliceMarkerNode({
      positionProperty: model.markerProperty,
      transform,
      radius: PROBE_RADIUS,
      accessibleName: StringManager.getInstance().getCommonA11yStrings().markerNameStringProperty,
      helpText: StringManager.getInstance().getExposureBudgetA11yStrings().controls.markerHelpStringProperty,
      createMovedResponse: () => describeMarker(model, probeTextProperty.value),
    });
    this.children = [
      new Rectangle(0, 0, size, size, { fill: ComputedTomographyColors.windowBackgroundColorProperty }),
      image,
      hint,
      spotOutline,
      new Rectangle(0, 0, size, size, { stroke: ComputedTomographyColors.graphAxisColorProperty }),
      this.markerNode,
    ];
  }
}
