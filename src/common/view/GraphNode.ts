/**
 * GraphNode.ts
 *
 * A titled graph frame with grid, tick labels and axis title. Screens add their
 * own curves, bands and images, which are clipped to the frame.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { ChartRectangle, ChartTransform, GridLineSet, LinePlot, TickLabelSet } from "scenerystack/bamboo";
import { type Range, toFixed } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { Orientation } from "scenerystack/phet-core";
import { Node, type Path, Text } from "scenerystack/scenery";
import ComputedTomographyColors from "../../ComputedTomographyColors.js";
import { FONTS } from "../../ComputedTomographyConstants.js";

/** Space left of the frame, for tick labels. */
export const LEFT_GUTTER = 34;
const TOP_GUTTER = 22;
const BOTTOM_GUTTER = 32;

type Color = NonNullable<Path["fill"]>;

export type GraphOptions = {
  /** Overall size, including title and labels. */
  width: number;
  height: number;
  title: TReadOnlyProperty<string>;
  xAxisTitle: TReadOnlyProperty<string>;
  xRange: Range;
  xTickSpacing: number;
  xDecimalPlaces: number;
  yRange: Range;
  yTickSpacing: number;
  yDecimalPlaces: number;
};

export class GraphNode extends Node {
  /** Converts graph coordinates to view coordinates inside the frame. */
  public readonly chartTransform: ChartTransform;

  /** Holds everything drawn inside the frame. */
  private readonly contentNode: Node;

  public constructor(options: GraphOptions) {
    super();
    const plotWidth = options.width - LEFT_GUTTER;
    const plotHeight = options.height - TOP_GUTTER - BOTTOM_GUTTER;
    this.chartTransform = new ChartTransform({
      viewWidth: plotWidth,
      viewHeight: plotHeight,
      modelXRange: options.xRange,
      modelYRange: options.yRange,
    });
    const grid = { stroke: ComputedTomographyColors.graphGridColorProperty };
    const tickLabel = (decimalPlaces: number) => ({
      edge: "min" as const,
      createLabel: (value: number) =>
        new Text(toFixed(value, decimalPlaces).replace("-", "\u2212"), {
          font: FONTS.SMALL,
          fill: ComputedTomographyColors.textColorProperty,
        }),
    });
    this.contentNode = new Node({ clipArea: Shape.rect(0, 0, plotWidth, plotHeight) });
    const plotArea = new Node({
      x: LEFT_GUTTER,
      y: TOP_GUTTER,
      children: [
        new ChartRectangle(this.chartTransform, { fill: ComputedTomographyColors.windowBackgroundColorProperty }),
        new GridLineSet(this.chartTransform, Orientation.HORIZONTAL, options.xTickSpacing, grid),
        new GridLineSet(this.chartTransform, Orientation.VERTICAL, options.yTickSpacing, grid),
        this.contentNode,
        new ChartRectangle(this.chartTransform, { stroke: ComputedTomographyColors.graphAxisColorProperty }),
        new TickLabelSet(
          this.chartTransform,
          Orientation.HORIZONTAL,
          options.xTickSpacing,
          tickLabel(options.xDecimalPlaces),
        ),
        new TickLabelSet(
          this.chartTransform,
          Orientation.VERTICAL,
          options.yTickSpacing,
          tickLabel(options.yDecimalPlaces),
        ),
      ],
    });
    const title = new Text(options.title, {
      font: FONTS.TITLE,
      fill: ComputedTomographyColors.textColorProperty,
      maxWidth: plotWidth,
      left: LEFT_GUTTER,
      top: 0,
    });
    const xTitle = new Text(options.xAxisTitle, {
      font: FONTS.SMALL,
      fill: ComputedTomographyColors.textColorProperty,
      maxWidth: plotWidth,
    });
    xTitle.localBoundsProperty.link(() => {
      xTitle.centerX = LEFT_GUTTER + plotWidth / 2;
      xTitle.bottom = options.height;
    });
    this.children = [plotArea, title, xTitle];
  }

  /** Adds a node, positioned with chartTransform, to the clipped area. */
  public addContent<T extends Node>(node: T): T {
    this.contentNode.addChild(node);
    return node;
  }

  public addCurve(stroke: Color, lineWidth = 2, lineDash: number[] = []): LinePlot {
    return this.addContent(new LinePlot(this.chartTransform, [], { stroke, lineWidth, lineDash }));
  }
}
