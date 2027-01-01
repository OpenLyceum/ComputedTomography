/**
 * attenuationDescriptions.ts
 *
 * Localized feedback on the prediction, shared by the panel and the spoken response.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import { formatSigned } from "../../common/view/formatSigned.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { AttenuationModel } from "../model/AttenuationModel.js";

/** Feedback on the submitted prediction, or an empty string before checking. */
export function createVerdictProperty(model: AttenuationModel): TReadOnlyProperty<string> {
  const strings = StringManager.getInstance().getAttenuationStrings();
  const common = StringManager.getInstance().getCommonStrings();
  return new DerivedProperty(
    [
      model.prediction.submittedProperty,
      model.sumProperty,
      common.correctStringProperty,
      common.incorrectStringProperty,
      strings.explainDoublingPatternStringProperty,
      strings.explainNothingStringProperty,
    ],
    (submitted, sum, correct, incorrect, doublingPattern, nothing) => {
      if (submitted === null) {
        return "";
      }
      const explanation =
        sum === 0
          ? nothing
          : StringUtils.fillIn(doublingPattern, {
              sum: formatSigned(sum, 2),
              doubleSum: formatSigned(2 * sum, 2),
              fraction: formatSigned(Math.exp(-sum), 3),
              newFraction: formatSigned(Math.exp(-2 * sum), 4),
            });
      return `${model.isCorrect(submitted) ? correct : incorrect} ${explanation}`;
    },
  );
}
