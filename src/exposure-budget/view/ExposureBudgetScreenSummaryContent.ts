/**
 * ExposureBudgetScreenSummaryContent.ts
 *
 * Screen summary for Exposure Budget. It gives the marker's reading but never the
 * place of the hidden spot.
 */

import { DerivedProperty, PatternStringProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { ScreenSummaryContent } from "scenerystack/sim";
import { StringManager } from "../../i18n/StringManager.js";
import type { ExposureBudgetModel } from "../model/ExposureBudgetModel.js";
import { createLatestScanProperty, createProbeTextProperty } from "./exposureDescriptions.js";

export class ExposureBudgetScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: ExposureBudgetModel) {
    const strings = StringManager.getInstance().getExposureBudgetStrings();
    const a11y = StringManager.getInstance().getExposureBudgetA11yStrings();
    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: new PatternStringProperty(a11y.currentDetailsPatternStringProperty, {
        case: model.caseProperty,
        views: model.viewCountProperty,
        photons: new DerivedProperty([model.photonsPerRayProperty], (photons) => toFixed(photons, 0)),
        noise: new DerivedProperty(
          [model.hasElectronicNoiseProperty, strings.onStringProperty, strings.offStringProperty],
          (isOn, on, off) => (isOn ? on : off),
        ),
        // Before the first scan both parts would say the same thing.
        latest: new DerivedProperty(
          [model.imageProperty, createLatestScanProperty(model), createProbeTextProperty(model)],
          (image, latest, probe) => (image ? `${latest} ${probe}` : latest),
        ),
      }),
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });
  }
}
