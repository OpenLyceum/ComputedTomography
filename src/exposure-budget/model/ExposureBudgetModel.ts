/**
 * ExposureBudgetModel.ts
 *
 * Each scan divides a photon budget among its views, and its noise follows from
 * the photons counted. The student looks for a low-contrast spot in the image.
 */

import { BooleanProperty, DerivedProperty, NumberProperty, Property, type TReadOnlyProperty } from "scenerystack/axon";
import { Random, Vector2, Vector2Property } from "scenerystack/dot";
import type { TModel } from "scenerystack/joist";
import {
  BUDGETS,
  CASE_RANGE,
  ELECTRONIC_NOISE,
  PROBE_RADIUS,
  SCAN_LOG_CAPACITY,
  SPLIT_DEFAULT,
  SPLIT_RANGE,
  SPOT_TOLERANCE,
} from "../../ComputedTomographyConstants.js";
import { addPhotonNoise } from "../../common/model/photonNoise.js";
import { circleStatistics, reconstructFiltered, scanPhantom } from "../../common/model/tomography.js";
import { createHiddenSpot, type HiddenSpot } from "./hiddenSpot.js";

export type Budget = keyof typeof BUDGETS;

/** Radius of the uniform patch at the center, where grain is measured (cm). */
const GRAIN_PATCH_RADIUS = 1.5;

export type ScanRecord = {
  /** Counts the scans of this case from 1. */
  readonly number: number;
  readonly viewCount: number;
  /** Photons sent along each ray of each view. */
  readonly photonsPerRay: number;
  readonly hasElectronicNoise: boolean;
  /** Standard deviation of the pixels in a uniform patch (cm⁻¹). */
  readonly grain: number;
};

/** Mean and standard deviation of the pixels under the marker (cm⁻¹). */
export type ProbeReading = { readonly mean: number; readonly deviation: number };

export type SpotVerdict = "noScan" | "missed" | "found";

export class ExposureBudgetModel implements TModel {
  public readonly caseProperty = new NumberProperty(CASE_RANGE.min, { range: CASE_RANGE });
  public readonly hiddenSpotProperty: TReadOnlyProperty<HiddenSpot>;

  public readonly budgetProperty = new Property<Budget>("medium");
  public readonly viewCountProperty = new NumberProperty(SPLIT_DEFAULT, { range: SPLIT_RANGE });
  public readonly hasElectronicNoiseProperty = new BooleanProperty(false);
  /** Photons each ray would get with the present settings. */
  public readonly photonsPerRayProperty: TReadOnlyProperty<number>;

  /** The latest image (cm⁻¹), or null before the first scan of a case. */
  public readonly imageProperty = new Property<Float32Array | null>(null);
  /** The latest scans of this case, the newest last. */
  public readonly scanLogProperty = new Property<readonly ScanRecord[]>([]);

  public readonly markerProperty = new Vector2Property(Vector2.ZERO);
  public readonly probeProperty: TReadOnlyProperty<ProbeReading | null>;

  /** Judgment of the marker's place, or null before checking. */
  public readonly verdictProperty = new Property<SpotVerdict | null>(null);

  /** True while reset() runs, so that views can tell a reset from a choice of case. */
  public isResetting = false;

  public constructor() {
    this.hiddenSpotProperty = new DerivedProperty([this.caseProperty], createHiddenSpot);
    this.photonsPerRayProperty = new DerivedProperty(
      [this.budgetProperty, this.viewCountProperty],
      (budget, viewCount) => BUDGETS[budget] / viewCount,
    );
    this.probeProperty = new DerivedProperty([this.imageProperty, this.markerProperty], (image, { x, y }) =>
      image ? circleStatistics(image, x, y, PROBE_RADIUS) : null,
    );
    const clearVerdict = () => {
      this.verdictProperty.value = null;
    };
    this.caseProperty.lazyLink(() => this.startCase());
    this.markerProperty.lazyLink(clearVerdict);
    this.imageProperty.lazyLink(clearVerdict);
  }

  /** Scans the slice with the present settings. */
  public scan(): ScanRecord {
    const number = (this.scanLogProperty.value.at(-1)?.number ?? 0) + 1;
    const viewCount = this.viewCountProperty.value;
    const hasElectronicNoise = this.hasElectronicNoiseProperty.value;
    const photonsPerRay = this.photonsPerRayProperty.value;
    // The seed makes every scan of a case repeatable and different from the one before it.
    const random = new Random({ seed: this.caseProperty.value / 1000 + number / 1_000_000 });
    const ideal = scanPhantom(this.hiddenSpotProperty.value.phantom, viewCount, 180);
    const image = reconstructFiltered(
      addPhotonNoise(ideal, photonsPerRay, hasElectronicNoise ? ELECTRONIC_NOISE : 0, random),
    );
    const grain = circleStatistics(image, 0, 0, GRAIN_PATCH_RADIUS).deviation;
    const record = { number, viewCount, photonsPerRay, hasElectronicNoise, grain };
    this.scanLogProperty.value = [...this.scanLogProperty.value, record].slice(-SCAN_LOG_CAPACITY);
    this.imageProperty.value = image;
    return record;
  }

  public checkMarker(): void {
    const isOnSpot = this.markerProperty.value.distance(this.hiddenSpotProperty.value.spot) <= SPOT_TOLERANCE;
    this.verdictProperty.value = this.imageProperty.value === null ? "noScan" : isOnSpot ? "found" : "missed";
  }

  private startCase(): void {
    this.imageProperty.reset();
    this.scanLogProperty.reset();
    this.markerProperty.reset();
    this.verdictProperty.reset();
  }

  public reset(): void {
    this.isResetting = true;
    this.caseProperty.reset();
    this.startCase();
    this.budgetProperty.reset();
    this.viewCountProperty.reset();
    this.hasElectronicNoiseProperty.reset();
    this.isResetting = false;
  }

  public dispose(): void {
    this.verdictProperty.dispose();
    this.probeProperty.dispose();
    this.markerProperty.dispose();
    this.scanLogProperty.dispose();
    this.imageProperty.dispose();
    this.photonsPerRayProperty.dispose();
    this.hasElectronicNoiseProperty.dispose();
    this.viewCountProperty.dispose();
    this.budgetProperty.dispose();
    this.hiddenSpotProperty.dispose();
    this.caseProperty.dispose();
  }
}
