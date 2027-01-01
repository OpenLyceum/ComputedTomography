/**
 * ReconstructionModel.ts
 *
 * Ordinary and filtered backprojection of the same ideal scan, and a diagnosis
 * of what limits the filtered image: the number of views or the range of angles.
 */

import { DerivedProperty, NumberProperty, Property, type TReadOnlyProperty } from "scenerystack/axon";
import type { TModel } from "scenerystack/joist";
import {
  COVERAGE_DEFAULT,
  COVERAGE_RANGE,
  LINE_HEIGHT_DEFAULT,
  LINE_HEIGHT_RANGE,
  VIEW_COUNT_DEFAULT,
  VIEW_COUNT_RANGE,
} from "../../ComputedTomographyConstants.js";
import { ChoiceCheck } from "../../common/model/ChoiceCheck.js";
import {
  cellCenter,
  GRID_SIZE,
  rasterize,
  reconstructFiltered,
  reconstructOrdinary,
  rowAt,
  type Scan,
  scanPhantom,
} from "../../common/model/tomography.js";
import { PHANTOMS, type PhantomName } from "./phantoms.js";

/** Radius of the region in which images are compared (cm). */
const COMPARISON_RADIUS = 8.5;

/** Below this pixel error (cm⁻¹) the image counts as close to the full scan. */
const CLOSE_ERROR = 0.01;

/** Two remedies count as equally good when their remaining errors differ by less than this fraction. */
const SIMILAR_FRACTION = 0.1;

export type Remedy = "moreViews" | "widerRange" | "neither";

/** Typical pixel differences from a full scan (cm⁻¹). */
export type Diagnosis = {
  readonly errorNow: number;
  /** With as many views as possible over the same range. */
  readonly errorWithMoreViews: number;
  /** With the same number of views over the full range. */
  readonly errorWithWiderRange: number;
  /** The remedies that count as right. */
  readonly correct: readonly Remedy[];
};

/** Root-mean-square difference of two images inside the comparison region. */
function imageError(image: Float32Array, reference: Float32Array): number {
  let sum = 0;
  let count = 0;
  for (let i = 0; i < image.length; i++) {
    const x = cellCenter(i % GRID_SIZE);
    const y = cellCenter(Math.floor(i / GRID_SIZE));
    if (x * x + y * y <= COMPARISON_RADIUS * COMPARISON_RADIUS) {
      sum += ((image[i] as number) - (reference[i] as number)) ** 2;
      count++;
    }
  }
  return Math.sqrt(sum / count);
}

/** Works out which change would help the filtered image most. @internal */
export function diagnose(name: PhantomName, viewCount: number, coverage: number): Diagnosis {
  const filtered = (views: number, range: number) => reconstructFiltered(scanPhantom(PHANTOMS[name], views, range));
  const reference = filtered(VIEW_COUNT_RANGE.max, COVERAGE_RANGE.max);
  const error = (views: number, range: number) => imageError(filtered(views, range), reference);
  const errorNow = error(viewCount, coverage);
  const errorWithMoreViews = error(VIEW_COUNT_RANGE.max, coverage);
  const errorWithWiderRange = error(viewCount, COVERAGE_RANGE.max);
  return {
    errorNow,
    errorWithMoreViews,
    errorWithWiderRange,
    correct: errorNow < CLOSE_ERROR ? ["neither"] : bestRemedies(errorWithMoreViews, errorWithWiderRange),
  };
}

function bestRemedies(errorWithMoreViews: number, errorWithWiderRange: number): readonly Remedy[] {
  const larger = Math.max(errorWithMoreViews, errorWithWiderRange);
  if (Math.abs(errorWithMoreViews - errorWithWiderRange) < SIMILAR_FRACTION * larger) {
    return ["moreViews", "widerRange"];
  }
  return [errorWithMoreViews < errorWithWiderRange ? "moreViews" : "widerRange"];
}

export class ReconstructionModel implements TModel {
  public readonly phantomProperty = new Property<PhantomName>("chest");
  public readonly viewCountProperty = new NumberProperty(VIEW_COUNT_DEFAULT, { range: VIEW_COUNT_RANGE });
  /** Range of angles the views are spread over (degrees). */
  public readonly coverageProperty = new NumberProperty(COVERAGE_DEFAULT, { range: COVERAGE_RANGE });
  /** Height of the line along which the images are compared (cm). */
  public readonly lineHeightProperty = new NumberProperty(LINE_HEIGHT_DEFAULT, { range: LINE_HEIGHT_RANGE });

  /** The object on the image grid (cm⁻¹). */
  public readonly objectImageProperty: TReadOnlyProperty<Float32Array>;
  private readonly scanProperty: TReadOnlyProperty<Scan>;
  /** Ordinary backprojection, as a fraction of its greatest pixel. */
  public readonly ordinaryImageProperty: TReadOnlyProperty<Float32Array>;
  /** Filtered backprojection (cm⁻¹). */
  public readonly filteredImageProperty: TReadOnlyProperty<Float32Array>;

  /** Typical difference between the filtered image and the object along the line (cm⁻¹). */
  public readonly lineErrorProperty: TReadOnlyProperty<number>;

  public readonly prediction = new ChoiceCheck<Remedy>("moreViews");
  /** Worked out when an answer is submitted; null before. */
  public readonly diagnosisProperty: TReadOnlyProperty<Diagnosis | null>;

  public constructor() {
    this.objectImageProperty = new DerivedProperty([this.phantomProperty], (name) => rasterize(PHANTOMS[name]));
    this.scanProperty = new DerivedProperty(
      [this.phantomProperty, this.viewCountProperty, this.coverageProperty],
      (name, viewCount, coverage) => scanPhantom(PHANTOMS[name], viewCount, coverage),
    );
    this.ordinaryImageProperty = new DerivedProperty([this.scanProperty], (scan) => {
      const image = reconstructOrdinary(scan);
      const greatest = image.reduce((a, b) => Math.max(a, b), 0);
      return image.map((value) => value / greatest);
    });
    this.filteredImageProperty = new DerivedProperty([this.scanProperty], reconstructFiltered);
    this.lineErrorProperty = new DerivedProperty(
      [this.filteredImageProperty, this.objectImageProperty, this.lineHeightProperty],
      (filtered, object, height) => {
        const objectRow = rowAt(object, height);
        const sum = rowAt(filtered, height).reduce(
          (total, value, i) => total + (value - (objectRow[i] as number)) ** 2,
          0,
        );
        return Math.sqrt(sum / GRID_SIZE);
      },
    );
    this.diagnosisProperty = new DerivedProperty([this.prediction.submittedProperty], (submitted) =>
      submitted === null
        ? null
        : diagnose(this.phantomProperty.value, this.viewCountProperty.value, this.coverageProperty.value),
    );
    const clearPrediction = () => this.prediction.clear();
    this.phantomProperty.lazyLink(clearPrediction);
    this.viewCountProperty.lazyLink(clearPrediction);
    this.coverageProperty.lazyLink(clearPrediction);
  }

  public reset(): void {
    this.phantomProperty.reset();
    this.viewCountProperty.reset();
    this.coverageProperty.reset();
    this.lineHeightProperty.reset();
    this.prediction.reset();
  }

  public dispose(): void {
    this.diagnosisProperty.dispose();
    this.prediction.dispose();
    this.lineErrorProperty.dispose();
    this.filteredImageProperty.dispose();
    this.ordinaryImageProperty.dispose();
    this.scanProperty.dispose();
    this.objectImageProperty.dispose();
    this.lineHeightProperty.dispose();
    this.coverageProperty.dispose();
    this.viewCountProperty.dispose();
    this.phantomProperty.dispose();
  }
}
