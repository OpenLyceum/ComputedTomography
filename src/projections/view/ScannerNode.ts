/**
 * ScannerNode.ts
 *
 * The hidden object with the source and detector that turn around it, and the
 * ray of the present view that passes through the marker.
 */

import { Shape } from "scenerystack/kite";
import { Circle, Line, Node, Path, Rectangle } from "scenerystack/scenery";
import ComputedTomographyColors from "../../ComputedTomographyColors.js";
import { ROD_TOLERANCE } from "../../ComputedTomographyConstants.js";
import { toRadians } from "../../common/model/phantom.js";
import { createSliceTransform } from "../../common/view/createSliceTransform.js";
import { SliceMarkerNode } from "../../common/view/SliceMarkerNode.js";
import { StringManager } from "../../i18n/StringManager.js";
import { FOAM } from "../model/hiddenRod.js";
import type { ProjectionsModel } from "../model/ProjectionsModel.js";
import { describeMarker } from "./projectionsDescriptions.js";

/** Distance from the center to the source and the detector, and half their width (cm). */
const DEVICE_DISTANCE = 10.5;
const DEVICE_HALF_WIDTH = 9;
/** Half the width of the view (cm), enough for the devices at any angle. */
const VIEW_RADIUS = 14.3;
const RAY_SPACING = 1.5;
const DEVICE_THICKNESS = 9;

export class ScannerNode extends Node {
  public readonly markerNode: Node;

  public constructor(model: ProjectionsModel, size: number) {
    super();
    const scale = size / (2 * VIEW_RADIUS);
    const transform = createSliceTransform(size, scale);

    // Drawn for the view at 0°, where the rays go straight up and detector position s is x.
    const rays = new Shape();
    for (let s = -DEVICE_HALF_WIDTH; s <= DEVICE_HALF_WIDTH; s += RAY_SPACING) {
      rays.moveTo(s * scale, DEVICE_DISTANCE * scale).lineTo(s * scale, -DEVICE_DISTANCE * scale);
    }
    const device = (y: number, fill: typeof ComputedTomographyColors.sourceColorProperty) =>
      new Rectangle(-DEVICE_HALF_WIDTH * scale, y, 2 * DEVICE_HALF_WIDTH * scale, DEVICE_THICKNESS, {
        fill,
        cornerRadius: 3,
      });
    // Points along the detector toward positive s.
    const directionArrow = new Path(new Shape().moveTo(0, -5).lineTo(9, 0).lineTo(0, 5).close(), {
      fill: ComputedTomographyColors.detectorColorProperty,
      x: DEVICE_HALF_WIDTH * scale + 3,
      y: -DEVICE_DISTANCE * scale - DEVICE_THICKNESS / 2,
    });
    const markerRay = new Line(0, DEVICE_DISTANCE * scale, 0, -DEVICE_DISTANCE * scale, {
      stroke: ComputedTomographyColors.markerColorProperty,
      lineWidth: 2,
    });
    const gantry = new Node({
      translation: transform.modelToViewXY(0, 0),
      children: [
        new Path(rays, { stroke: ComputedTomographyColors.beamColorProperty, opacity: 0.45 }),
        markerRay,
        device(DEVICE_DISTANCE * scale, ComputedTomographyColors.sourceColorProperty),
        device(-DEVICE_DISTANCE * scale - DEVICE_THICKNESS, ComputedTomographyColors.detectorColorProperty),
        directionArrow,
      ],
    });
    model.angleProperty.link((angle) => {
      gantry.rotation = -toRadians(angle);
    });
    model.markerPositionProperty.link((position) => {
      markerRay.x = position * scale;
    });

    const inside = new Node();
    model.hiddenRodProperty.link(({ phantom }) => {
      for (const disc of inside.children) {
        disc.dispose();
      }
      inside.children = phantom.slice(1).map(
        ({ x, y, radius, attenuation }) =>
          new Circle(radius * scale, {
            translation: transform.modelToViewXY(x, y),
            fill: ComputedTomographyColors.outlineColorProperty,
            opacity: Math.min(1, attenuation * 3),
          }),
      );
    });
    model.isInsideShownProperty.linkAttribute(inside, "visible");

    const a11y = StringManager.getInstance().getProjectionsA11yStrings();
    this.markerNode = new SliceMarkerNode({
      positionProperty: model.markerProperty,
      transform,
      radius: ROD_TOLERANCE + 0.2,
      accessibleName: StringManager.getInstance().getCommonA11yStrings().markerNameStringProperty,
      helpText: a11y.controls.markerHelpStringProperty,
      createMovedResponse: () => describeMarker(model),
    });
    this.children = [
      new Rectangle(0, 0, size, size, {
        fill: ComputedTomographyColors.windowBackgroundColorProperty,
        stroke: ComputedTomographyColors.graphAxisColorProperty,
      }),
      new Circle(FOAM.radius * scale, {
        translation: transform.modelToViewXY(FOAM.x, FOAM.y),
        fill: ComputedTomographyColors.panelBackgroundColorProperty,
        stroke: ComputedTomographyColors.outlineColorProperty,
        lineWidth: 2,
      }),
      inside,
      gantry,
      this.markerNode,
    ];
  }
}
