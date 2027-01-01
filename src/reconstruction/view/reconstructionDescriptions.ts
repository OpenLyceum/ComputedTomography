/**
 * reconstructionDescriptions.ts
 *
 * Localized feedback on what limits the image, shared by the panel and the spoken response.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { StringManager } from "../../i18n/StringManager.js";
import type { ReconstructionModel } from "../model/ReconstructionModel.js";

/** Whether the submitted answer is right; false before checking. */
export function createIsCorrectProperty(model: ReconstructionModel): TReadOnlyProperty<boolean> {
  return new DerivedProperty(
    [model.prediction.submittedProperty, model.diagnosisProperty],
    (submitted, diagnosis) => submitted !== null && diagnosis?.correct.includes(submitted) === true,
  );
}

/** Feedback on the submitted answer, or an empty string before checking. */
export function createVerdictProperty(
  model: ReconstructionModel,
  isCorrectProperty: TReadOnlyProperty<boolean>,
): TReadOnlyProperty<string> {
  const strings = StringManager.getInstance().getReconstructionStrings();
  const common = StringManager.getInstance().getCommonStrings();
  return new DerivedProperty(
    [
      model.diagnosisProperty,
      isCorrectProperty,
      common.correctStringProperty,
      common.incorrectStringProperty,
      strings.errorsPatternStringProperty,
      strings.explainMoreViewsStringProperty,
      strings.explainWiderRangeStringProperty,
      strings.explainNeitherStringProperty,
      strings.explainBothStringProperty,
    ],
    (diagnosis, isCorrect, correct, incorrect, errorsPattern, moreViews, widerRange, neither, both) => {
      if (!diagnosis) {
        return "";
      }
      const [remedy = "neither", second] = diagnosis.correct;
      const explanation = second ? both : { moreViews, widerRange, neither }[remedy];
      const errors = StringUtils.fillIn(errorsPattern, {
        now: toFixed(diagnosis.errorNow, 3),
        moreViews: toFixed(diagnosis.errorWithMoreViews, 3),
        widerRange: toFixed(diagnosis.errorWithWiderRange, 3),
      });
      return `${isCorrect ? correct : incorrect} ${explanation} ${errors}`;
    },
  );
}
