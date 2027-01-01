/**
 * ProjectionsScreenSummaryContent.ts
 *
 * Screen summary for Projections. The rod's place is given only once the inside is shown.
 */

import { DerivedProperty, PatternStringProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { ScreenSummaryContent } from "scenerystack/sim";
import { formatSigned } from "../../common/view/formatSigned.js";
import { StringManager } from "../../i18n/StringManager.js";
import { type ProjectionsModel, VIEW_COUNT } from "../model/ProjectionsModel.js";
import { createInsideProperty } from "./projectionsDescriptions.js";

export class ProjectionsScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: ProjectionsModel) {
    const a11y = StringManager.getInstance().getProjectionsA11yStrings();
    const position = (property: TReadOnlyProperty<number>) =>
      new DerivedProperty([property], (value) => formatSigned(value, 1));
    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: new PatternStringProperty(a11y.currentDetailsPatternStringProperty, {
        case: model.caseProperty,
        angle: model.angleProperty,
        count: new DerivedProperty([model.recordedProperty], (recorded) => recorded.filter(Boolean).length),
        total: VIEW_COUNT,
        strongest: position(model.strongestPositionProperty),
        markerRay: position(model.markerPositionProperty),
        x: new DerivedProperty([model.markerProperty], ({ x }) => formatSigned(x, 2)),
        y: new DerivedProperty([model.markerProperty], ({ y }) => formatSigned(y, 2)),
        inside: createInsideProperty(model),
      }),
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });
  }
}
