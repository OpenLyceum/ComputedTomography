/**
 * projectionsDescriptions.ts
 *
 * Localized text about the rays, the hidden rod and the verdict, shared by the
 * view, the spoken responses and the screen summary.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import { formatSigned } from "../../common/view/formatSigned.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { ProjectionsModel } from "../model/ProjectionsModel.js";

/** Feedback on the marker's place, or an empty string before checking. */
export function createVerdictProperty(model: ProjectionsModel): TReadOnlyProperty<string> {
  const strings = StringManager.getInstance().getProjectionsStrings();
  return new DerivedProperty(
    [
      model.verdictProperty,
      model.hiddenRodProperty,
      strings.mismatchPatternStringProperty,
      strings.ambiguousStringProperty,
      strings.foundPatternStringProperty,
    ],
    (verdict, { rod }, mismatchPattern, ambiguous, foundPattern) => {
      switch (verdict?.kind) {
        case "mismatch":
          return StringUtils.fillIn(mismatchPattern, {
            angle: formatSigned(verdict.angle, 0),
            marker: formatSigned(verdict.markerPosition, 1),
            rod: formatSigned(verdict.rodPosition, 1),
          });
        case "ambiguous":
          return ambiguous;
        case "found":
          return StringUtils.fillIn(foundPattern, { x: formatSigned(rod.x, 1), y: formatSigned(rod.y, 1) });
        default:
          return "";
      }
    },
  );
}

/** Where the rod is once the inside is shown, and until then a note that it is hidden. */
export function createInsideProperty(model: ProjectionsModel): TReadOnlyProperty<string> {
  const a11y = StringManager.getInstance().getProjectionsA11yStrings();
  return new DerivedProperty(
    [
      model.isInsideShownProperty,
      model.hiddenRodProperty,
      a11y.insideHiddenStringProperty,
      a11y.insideShownPatternStringProperty,
    ],
    (isShown, { rod }, hidden, pattern) =>
      isShown ? StringUtils.fillIn(pattern, { x: formatSigned(rod.x, 1), y: formatSigned(rod.y, 1) }) : hidden,
  );
}

/** What to say after the marker moves. */
export function describeMarker(model: ProjectionsModel): string {
  const { x, y } = model.markerProperty.value;
  return StringUtils.fillIn(
    StringManager.getInstance().getProjectionsA11yStrings().responses.movedPatternStringProperty.value,
    {
      x: formatSigned(x, 2),
      y: formatSigned(y, 2),
      markerRay: formatSigned(model.markerPositionProperty.value, 1),
      strongest: formatSigned(model.strongestPositionProperty.value, 1),
    },
  );
}
