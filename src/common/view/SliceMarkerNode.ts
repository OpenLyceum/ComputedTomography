/**
 * SliceMarkerNode.ts
 *
 * A ring that the student moves over a slice, by pointer or arrow keys, on a grid.
 */

import { Property, type TReadOnlyProperty } from "scenerystack/axon";
import { Bounds2, roundSymmetric, Vector2, type Vector2Property } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import type { ModelViewTransform2 } from "scenerystack/phetcommon";
import { InteractiveHighlighting, Node, Path, RichDragListener } from "scenerystack/scenery";
import ComputedTomographyColors from "../../ComputedTomographyColors.js";
import { MARKER_GRID, MARKER_KEYBOARD_STEP, MARKER_REACH } from "../../ComputedTomographyConstants.js";

/** Least radius that is easy to touch (pixels). */
const TOUCH_RADIUS = 24;

/** Nearest grid point that is within reach of the center. */
function keepOnGrid(point: Vector2): Vector2 {
  const scale = point.magnitude > MARKER_REACH ? MARKER_REACH / point.magnitude : 1;
  const snap = (value: number) => {
    const steps = (value * scale) / MARKER_GRID;
    // Rounding toward the center at the edge keeps the marker within reach.
    return MARKER_GRID * (scale < 1 ? Math.trunc(steps) : roundSymmetric(steps));
  };
  return new Vector2(snap(point.x), snap(point.y));
}

export type SliceMarkerOptions = {
  /** Position in the slice (cm). */
  positionProperty: Vector2Property;
  transform: ModelViewTransform2;
  /** Radius of the ring (cm). */
  radius: number;
  accessibleName: TReadOnlyProperty<string>;
  helpText: TReadOnlyProperty<string>;
  /** What to say after a completed move. */
  createMovedResponse: () => string;
};

/** Lives as long as its screen, so it has no dispose. */
export class SliceMarkerNode extends InteractiveHighlighting(Node) {
  public constructor(options: SliceMarkerOptions) {
    const radius = options.transform.modelToViewDeltaX(options.radius);
    const shape = Shape.circle(0, 0, radius);
    for (const [x, y] of [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ] as const) {
      shape.moveTo(x * radius, y * radius).lineTo(x * (radius + 7), y * (radius + 7));
    }
    super({
      children: [
        new Path(shape, { stroke: ComputedTomographyColors.markerHaloColorProperty, lineWidth: 5 }),
        new Path(shape, { stroke: ComputedTomographyColors.markerColorProperty, lineWidth: 2.5 }),
      ],
      cursor: "move",
      tagName: "div",
      ariaRole: "application",
      focusable: true,
      focusHighlight: Shape.circle(0, 0, radius + 12),
      accessibleName: options.accessibleName,
      accessibleHelpText: options.helpText,
    });
    const grabArea = Shape.circle(0, 0, Math.max(TOUCH_RADIUS, radius + 8));
    this.mouseArea = grabArea;
    this.touchArea = grabArea;
    this.addInputListener(
      new RichDragListener({
        positionProperty: options.positionProperty,
        transform: options.transform,
        dragBoundsProperty: new Property(new Bounds2(-MARKER_REACH, -MARKER_REACH, MARKER_REACH, MARKER_REACH)),
        mapPosition: keepOnGrid,
        end: (_event, listener) => {
          if (!listener.interrupted) {
            this.addAccessibleContextResponse(options.createMovedResponse());
          }
        },
        keyboardDragListenerOptions: {
          dragDelta: options.transform.modelToViewDeltaX(MARKER_KEYBOARD_STEP),
          shiftDragDelta: options.transform.modelToViewDeltaX(MARKER_GRID),
        },
      }),
    );
    options.positionProperty.link((position) => {
      this.translation = options.transform.modelToViewPosition(position);
    });
  }
}
