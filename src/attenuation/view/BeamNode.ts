/**
 * BeamNode.ts
 *
 * The source, the layers and the detector. The beam fades in proportion to the
 * fraction of photons left at each depth.
 */

import { Node, Rectangle } from "scenerystack/scenery";
import ComputedTomographyColors from "../../ComputedTomographyColors.js";
import type { AttenuationModel } from "../model/AttenuationModel.js";
import { COEFFICIENTS, type Layer } from "../model/AttenuationModel.js";
import { materialColorProperty } from "./materialColors.js";

const LAYER_HEIGHT = 110;
const BEAM_HEIGHT = 14;
const DEVICE_HEIGHT = 56;
const DEVICE_WIDTH = 22;
/** Space between the detector and the right edge of the view. */
const DETECTOR_MARGIN = 20;
/** Depth over which the beam is drawn with even brightness (cm). */
const STEP = 0.25;

export class BeamNode extends Node {
  /**
   * @param depthOrigin - where depth zero is (pixels from the left edge)
   * @param scale - pixels per cm
   */
  public constructor(model: AttenuationModel, width: number, height: number, depthOrigin: number, scale: number) {
    super();
    const centerY = height / 2;
    const detectorX = width - DETECTOR_MARGIN - DEVICE_WIDTH;
    const device = (x: number, fill: typeof ComputedTomographyColors.sourceColorProperty) =>
      new Rectangle(x, centerY - DEVICE_HEIGHT / 2, DEVICE_WIDTH, DEVICE_HEIGHT, { fill, cornerRadius: 4 });
    const sourceX = depthOrigin - DEVICE_WIDTH - 8;
    const layersNode = new Node();
    const shadesNode = new Node();

    const beamTop = centerY - BEAM_HEIGHT / 2;
    const beamRectangle = (startX: number) => new Rectangle(startX, beamTop, detectorX - startX, BEAM_HEIGHT);
    const fullBeam = beamRectangle(sourceX + DEVICE_WIDTH);
    fullBeam.fill = ComputedTomographyColors.beamColorProperty;
    // Each step takes the same share from everything behind it, so its shade runs all the way to the detector.
    const shadesIn = ({ material, start, thickness }: Layer) =>
      Array.from({ length: Math.floor(thickness / STEP + 0.5) }, (_, i) => {
        const shade = beamRectangle(depthOrigin + (start + (i + 0.5) * STEP) * scale);
        shade.fill = ComputedTomographyColors.windowBackgroundColorProperty;
        shade.opacity = 1 - Math.exp(-COEFFICIENTS[material] * STEP);
        return shade;
      });
    this.children = [
      new Rectangle(0, 0, width, height, {
        fill: ComputedTomographyColors.windowBackgroundColorProperty,
        stroke: ComputedTomographyColors.graphAxisColorProperty,
      }),
      layersNode,
      fullBeam,
      shadesNode,
      device(sourceX, ComputedTomographyColors.sourceColorProperty),
      device(detectorX, ComputedTomographyColors.detectorColorProperty),
    ];
    model.layersProperty.link((layers) => {
      for (const node of [...layersNode.children, ...shadesNode.children]) {
        node.dispose();
      }
      layersNode.children = layers.map(
        ({ material, start, thickness }) =>
          new Rectangle(depthOrigin + start * scale, centerY - LAYER_HEIGHT / 2, thickness * scale, LAYER_HEIGHT, {
            fill: materialColorProperty(material),
          }),
      );
      shadesNode.children = layers.flatMap(shadesIn);
    });
  }
}
