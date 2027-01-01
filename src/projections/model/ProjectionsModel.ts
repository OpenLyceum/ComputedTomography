/**
 * ProjectionsModel.ts
 *
 * A source and detector turn around a hidden object and record one view at each
 * angle. Each view is a column of the sinogram. The student moves a marker until
 * its trace matches the trace of the dense rod.
 */

import { BooleanProperty, DerivedProperty, NumberProperty, Property, type TReadOnlyProperty } from "scenerystack/axon";
import { Vector2, Vector2Property } from "scenerystack/dot";
import type { TModel } from "scenerystack/joist";
import { ANGLE_RANGE, ANGLE_STEP, CASE_RANGE, ROD_TOLERANCE } from "../../ComputedTomographyConstants.js";
import { detectorPosition, rayAttenuation } from "../../common/model/phantom.js";
import { cellCenter, GRID_SIZE } from "../../common/model/tomography.js";
import { createHiddenRod, type HiddenRod } from "./hiddenRod.js";

export const VIEW_COUNT = (ANGLE_RANGE.max - ANGLE_RANGE.min) / ANGLE_STEP + 1;

export type RodVerdict =
  /** The marker's ray misses the rod's ray in a recorded view. */
  | {
      readonly kind: "mismatch";
      readonly angle: number;
      readonly markerPosition: number;
      readonly rodPosition: number;
    }
  /** The marker fits the recorded views, but is not on the rod. */
  | { readonly kind: "ambiguous" }
  | { readonly kind: "found" };

export class ProjectionsModel implements TModel {
  public readonly caseProperty = new NumberProperty(CASE_RANGE.min, { range: CASE_RANGE });
  public readonly hiddenRodProperty: TReadOnlyProperty<HiddenRod>;

  /** Angle of the present view (degrees). */
  public readonly angleProperty = new NumberProperty(ANGLE_RANGE.min, { range: ANGLE_RANGE });

  /** Whether the view at each step of the angle has been recorded. */
  public readonly recordedProperty = new Property<readonly boolean[]>(onlyFirstView());

  /** ln(I₀/I) across the detector in the present view. */
  public readonly readingsProperty: TReadOnlyProperty<readonly number[]>;
  /** Detector position of the largest reading in the present view (cm). */
  public readonly strongestPositionProperty: TReadOnlyProperty<number>;

  public readonly markerProperty = new Vector2Property(Vector2.ZERO);
  /** Detector position of the ray through the marker in the present view (cm). */
  public readonly markerPositionProperty: TReadOnlyProperty<number>;

  public readonly showMarkerTraceProperty = new BooleanProperty(true);
  public readonly showInsideProperty = new BooleanProperty(false);

  /** Judgment of the marker's place, or null before checking. */
  public readonly verdictProperty = new Property<RodVerdict | null>(null);
  public readonly isInsideShownProperty: TReadOnlyProperty<boolean>;

  /** True while reset() runs, so that views can tell a reset from a choice of case. */
  public isResetting = false;

  public constructor() {
    this.hiddenRodProperty = new DerivedProperty([this.caseProperty], createHiddenRod);
    this.readingsProperty = new DerivedProperty([this.hiddenRodProperty, this.angleProperty], ({ phantom }, angle) =>
      Array.from({ length: GRID_SIZE }, (_, j) => rayAttenuation(phantom, angle, cellCenter(j))),
    );
    this.strongestPositionProperty = new DerivedProperty([this.readingsProperty], (readings) =>
      cellCenter(readings.indexOf(Math.max(...readings))),
    );
    this.markerPositionProperty = new DerivedProperty([this.markerProperty, this.angleProperty], ({ x, y }, angle) =>
      detectorPosition(x, y, angle),
    );
    this.isInsideShownProperty = new DerivedProperty(
      [this.showInsideProperty, this.verdictProperty],
      (showInside, verdict) => showInside || verdict?.kind === "found",
    );
    const clearVerdict = () => {
      this.verdictProperty.value = null;
    };
    this.caseProperty.lazyLink(() => this.startCase());
    this.markerProperty.lazyLink(clearVerdict);
    // The source and detector sweep through every angle between two settings.
    this.angleProperty.lazyLink((angle, oldAngle) => {
      const [first, last] = [viewIndex(Math.min(angle, oldAngle)), viewIndex(Math.max(angle, oldAngle))];
      this.record((view) => view >= first && view <= last);
    });
  }

  /** Records a view at every angle. */
  public scanAll(): void {
    this.record(() => true);
  }

  public checkMarker(): void {
    this.verdictProperty.value = this.judge();
  }

  private record(isNew: (view: number) => boolean): void {
    const recorded = this.recordedProperty.value;
    if (recorded.some((isRecorded, view) => !isRecorded && isNew(view))) {
      this.recordedProperty.value = recorded.map((isRecorded, view) => isRecorded || isNew(view));
      // A verdict of "ambiguous" asks for another view, so it ends when one arrives.
      if (this.verdictProperty.value?.kind === "ambiguous") {
        this.verdictProperty.value = null;
      }
    }
  }

  private judge(): RodVerdict {
    const marker = this.markerProperty.value;
    const { rod } = this.hiddenRodProperty.value;
    const views = this.recordedProperty.value
      .flatMap((isRecorded, view) => (isRecorded ? [view * ANGLE_STEP] : []))
      .map((angle) => ({
        angle,
        markerPosition: detectorPosition(marker.x, marker.y, angle),
        rodPosition: detectorPosition(rod.x, rod.y, angle),
      }));
    const miss = (view: (typeof views)[number]) => Math.abs(view.markerPosition - view.rodPosition);
    const worst = views.reduce((a, b) => (miss(b) > miss(a) ? b : a));
    if (miss(worst) > ROD_TOLERANCE) {
      return { kind: "mismatch", ...worst };
    }
    // One view fixes only the ray the rod is on, so a marker that fits it may be right by luck.
    return views.length > 1 && marker.distance(rod) <= ROD_TOLERANCE ? { kind: "found" } : { kind: "ambiguous" };
  }

  private startCase(): void {
    this.angleProperty.reset();
    this.recordedProperty.value = onlyFirstView();
    this.markerProperty.reset();
    this.verdictProperty.reset();
  }

  public reset(): void {
    this.isResetting = true;
    this.caseProperty.reset();
    this.startCase();
    this.showMarkerTraceProperty.reset();
    this.showInsideProperty.reset();
    this.isResetting = false;
  }

  public dispose(): void {
    this.isInsideShownProperty.dispose();
    this.verdictProperty.dispose();
    this.showInsideProperty.dispose();
    this.showMarkerTraceProperty.dispose();
    this.markerPositionProperty.dispose();
    this.markerProperty.dispose();
    this.strongestPositionProperty.dispose();
    this.readingsProperty.dispose();
    this.recordedProperty.dispose();
    this.angleProperty.dispose();
    this.hiddenRodProperty.dispose();
    this.caseProperty.dispose();
  }
}

function onlyFirstView(): boolean[] {
  return Array.from({ length: VIEW_COUNT }, (_, view) => view === 0);
}

/** Column of the sinogram for an angle that is a multiple of ANGLE_STEP. */
function viewIndex(angle: number): number {
  return Math.floor((angle - ANGLE_RANGE.min) / ANGLE_STEP + 0.5);
}
