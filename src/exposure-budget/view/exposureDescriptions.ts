/**
 * exposureDescriptions.ts
 *
 * Localized text about scans, the marker's reading and the verdict, shared by the
 * view, the spoken responses and the screen summary.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { SOFT_TISSUE_ATTENUATION, SPOT_CONTRAST } from "../../ComputedTomographyConstants.js";
import { formatSigned } from "../../common/view/formatSigned.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { ExposureBudgetModel } from "../model/ExposureBudgetModel.js";

/** Attenuation coefficients on this screen are given to 0.001 cm⁻¹. */
export function formatAttenuation(value: number): string {
  return toFixed(value, 3).replace("-", "\u2212");
}

/** The image under the marker, or a note that there is no image yet. */
export function createProbeTextProperty(model: ExposureBudgetModel): TReadOnlyProperty<string> {
  const strings = StringManager.getInstance().getExposureBudgetStrings();
  return new DerivedProperty(
    [model.probeProperty, strings.probePatternStringProperty, strings.noImageStringProperty],
    (probe, pattern, noImage) =>
      probe
        ? StringUtils.fillIn(pattern, {
            mean: formatAttenuation(probe.mean),
            deviation: formatAttenuation(probe.deviation),
          })
        : noImage,
  );
}

/** Feedback on the marker's place, or an empty string before checking. */
export function createVerdictProperty(model: ExposureBudgetModel): TReadOnlyProperty<string> {
  const strings = StringManager.getInstance().getExposureBudgetStrings();
  return new DerivedProperty(
    [
      model.verdictProperty,
      model.probeProperty,
      strings.noScanStringProperty,
      strings.missedPatternStringProperty,
      strings.foundPatternStringProperty,
    ],
    (verdict, probe, noScan, missedPattern, foundPattern) => {
      if (verdict === null) {
        return "";
      }
      if (verdict === "noScan" || !probe) {
        return noScan;
      }
      return StringUtils.fillIn(verdict === "found" ? foundPattern : missedPattern, {
        mean: formatAttenuation(probe.mean),
        spot: formatAttenuation(SOFT_TISSUE_ATTENUATION + SPOT_CONTRAST),
        tissue: formatAttenuation(SOFT_TISSUE_ATTENUATION),
      });
    },
  );
}

/** The newest scan, or a note that there is none. */
export function createLatestScanProperty(model: ExposureBudgetModel): TReadOnlyProperty<string> {
  const a11y = StringManager.getInstance().getExposureBudgetA11yStrings();
  return new DerivedProperty(
    [
      model.scanLogProperty,
      a11y.responses.scannedPatternStringProperty,
      StringManager.getInstance().getExposureBudgetStrings().noImageStringProperty,
    ],
    (log, pattern, noImage) => {
      const scan = log.at(-1);
      return scan
        ? StringUtils.fillIn(pattern, {
            number: scan.number,
            views: scan.viewCount,
            photons: toFixed(scan.photonsPerRay, 0),
            grain: formatAttenuation(scan.grain),
          })
        : noImage;
    },
  );
}

/** What to say after the marker moves. */
export function describeMarker(model: ExposureBudgetModel, probeText: string): string {
  const { x, y } = model.markerProperty.value;
  return StringUtils.fillIn(
    StringManager.getInstance().getExposureBudgetA11yStrings().responses.movedPatternStringProperty.value,
    { x: formatSigned(x, 2), y: formatSigned(y, 2), probe: probeText },
  );
}
