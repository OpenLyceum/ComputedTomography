/**
 * AttenuationScreenSummaryContent.ts
 *
 * Screen summary for Attenuation: the layers and what gets through them.
 */

import { DerivedProperty, PatternStringProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { ScreenSummaryContent } from "scenerystack/sim";
import { StringManager } from "../../i18n/StringManager.js";
import type { AttenuationModel, Material } from "../model/AttenuationModel.js";

export class AttenuationScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: AttenuationModel) {
    const a11y = StringManager.getInstance().getAttenuationA11yStrings();
    const thickness = (material: Material) =>
      new DerivedProperty([model.thicknessProperties[material]], (value) => toFixed(value, 1));
    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: new PatternStringProperty(a11y.currentDetailsPatternStringProperty, {
        lung: thickness("lung"),
        softTissue: thickness("softTissue"),
        bone: thickness("bone"),
        order: new DerivedProperty(
          [model.isReversedProperty, a11y.boneFirstStringProperty, a11y.lungFirstStringProperty],
          (isReversed, boneFirst, lungFirst) => (isReversed ? boneFirst : lungFirst),
        ),
        sum: new DerivedProperty([model.sumProperty], (sum) => toFixed(sum, 2)),
        fraction: new DerivedProperty([model.fractionProperty], (fraction) => toFixed(fraction, 3)),
      }),
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });
  }
}
