/**
 * ReconstructionScreenSummaryContent.ts
 *
 * Screen summary for Reconstruction: the scan, and how far the filtered image is
 * from the object along the chosen line.
 */

import { DerivedProperty, PatternStringProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { ScreenSummaryContent } from "scenerystack/sim";
import { formatSigned } from "../../common/view/formatSigned.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { ReconstructionModel } from "../model/ReconstructionModel.js";

export class ReconstructionScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: ReconstructionModel) {
    const strings = StringManager.getInstance().getReconstructionStrings();
    const a11y = StringManager.getInstance().getReconstructionA11yStrings();
    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: new PatternStringProperty(a11y.currentDetailsPatternStringProperty, {
        object: new DerivedProperty(
          [model.phantomProperty, strings.rodStringProperty, strings.chestStringProperty, strings.pinsStringProperty],
          (name, rod, chest, pins) => ({ rod, chest, pins })[name],
        ),
        views: model.viewCountProperty,
        range: model.coverageProperty,
        height: new DerivedProperty([model.lineHeightProperty], (height) => formatSigned(height, 1)),
        error: new DerivedProperty([model.lineErrorProperty], (error) => toFixed(error, 3)),
      }),
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });
  }
}
