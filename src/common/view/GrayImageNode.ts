/**
 * GrayImageNode.ts
 *
 * Draws a grid of numbers as a gray image, from black at one level to white at
 * another. Cells that are NaN stay transparent, for data not yet recorded.
 */

import { Bounds2, clamp } from "scenerystack/dot";
import { CanvasNode } from "scenerystack/scenery";
import ComputedTomographyColors from "../../ComputedTomographyColors.js";

export type GrayImageOptions = {
  /** Size of the drawn image (view pixels). */
  width: number;
  height: number;
  /** Size of the grid. Values are row-major, top row first. */
  columns: number;
  rows: number;
  /** Values drawn black and white. */
  blackLevel: number;
  whiteLevel: number;
  /** Blend neighboring cells. */
  isSmooth: boolean;
};

/** Lives as long as its screen, so it has no dispose. */
export class GrayImageNode extends CanvasNode {
  private readonly imageOptions: GrayImageOptions;
  private values: ArrayLike<number> | null = null;
  private gridCanvas: HTMLCanvasElement | null = null;
  private isGridStale = true;

  public constructor(options: GrayImageOptions) {
    super({ canvasBounds: new Bounds2(0, 0, options.width, options.height) });
    this.imageOptions = options;
    const repaint = () => this.markStale();
    ComputedTomographyColors.imageDarkColorProperty.link(repaint);
    ComputedTomographyColors.imageLightColorProperty.link(repaint);
  }

  /** Shows an image, or nothing for null. */
  public setValues(values: ArrayLike<number> | null): void {
    this.values = values;
    this.markStale();
  }

  private markStale(): void {
    this.isGridStale = true;
    this.invalidatePaint();
  }

  public override paintCanvas(context: CanvasRenderingContext2D): void {
    if (!this.values) {
      return;
    }
    if (!this.gridCanvas) {
      this.gridCanvas = document.createElement("canvas");
      this.gridCanvas.width = this.imageOptions.columns;
      this.gridCanvas.height = this.imageOptions.rows;
    }
    if (this.isGridStale) {
      this.paintGrid(this.gridCanvas, this.values);
      this.isGridStale = false;
    }
    context.imageSmoothingEnabled = this.imageOptions.isSmooth;
    context.drawImage(this.gridCanvas, 0, 0, this.imageOptions.width, this.imageOptions.height);
  }

  private paintGrid(canvas: HTMLCanvasElement, values: ArrayLike<number>): void {
    const gridContext = canvas.getContext("2d");
    if (!gridContext) {
      return;
    }
    const { columns, rows, blackLevel, whiteLevel } = this.imageOptions;
    const dark = ComputedTomographyColors.imageDarkColorProperty.value;
    const light = ComputedTomographyColors.imageLightColorProperty.value;
    const imageData = gridContext.createImageData(columns, rows);
    for (let i = 0; i < columns * rows; i++) {
      const value = values[i] as number;
      if (!Number.isNaN(value)) {
        const level = clamp((value - blackLevel) / (whiteLevel - blackLevel), 0, 1);
        imageData.data.set(
          [
            dark.red + level * (light.red - dark.red),
            dark.green + level * (light.green - dark.green),
            dark.blue + level * (light.blue - dark.blue),
            255,
          ],
          4 * i,
        );
      }
    }
    gridContext.putImageData(imageData, 0, 0);
  }
}
