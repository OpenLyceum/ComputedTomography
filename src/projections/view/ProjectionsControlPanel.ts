/**
 * ProjectionsControlPanel.ts
 *
 * The case, the view angle, what is shown, and the check of the marker's place.
 */

import { DerivedProperty } from "scenerystack/axon";
import type { Node } from "scenerystack/scenery";
import { ANGLE_RANGE, ANGLE_STEP, CONTROL_PANEL_WIDTH } from "../../ComputedTomographyConstants.js";
import { ComputedTomographyPanel } from "../../common/ComputedTomographyPanel.js";
import { createCaseControl } from "../../common/view/createCaseControl.js";
import { createPushButton } from "../../common/view/createPushButton.js";
import { createVerdictText } from "../../common/view/createVerdictText.js";
import { createCheckbox, createHeading, createNumberControl, panelColumn } from "../../common/view/panelControls.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { ProjectionsModel } from "../model/ProjectionsModel.js";
import { createVerdictProperty } from "./projectionsDescriptions.js";

const BUTTON_TEXT_WIDTH = 180;

export class ProjectionsControlPanel extends ComputedTomographyPanel {
  /** Focusable controls in traversal order. */
  public readonly focusOrder: Node[];

  public constructor(model: ProjectionsModel) {
    const common = StringManager.getInstance().getCommonStrings();
    const strings = StringManager.getInstance().getProjectionsStrings();
    const a11y = StringManager.getInstance().getProjectionsA11yStrings();

    const caseControl = createCaseControl(model);
    const angleControl = createNumberControl({
      title: strings.angleStringProperty,
      property: model.angleProperty,
      range: ANGLE_RANGE,
      delta: ANGLE_STEP,
      decimalPlaces: 0,
      valuePattern: common.degreesPatternStringProperty,
      helpText: a11y.controls.angleHelpStringProperty,
    });
    const scanButton = createPushButton(
      strings.scanAllStringProperty,
      a11y.controls.scanAllHelpStringProperty,
      () => {
        model.scanAll();
        scanButton.addAccessibleContextResponse(a11y.responses.allRecordedStringProperty);
      },
      BUTTON_TEXT_WIDTH,
    );
    const traceCheckbox = createCheckbox(
      model.showMarkerTraceProperty,
      strings.showMarkerTraceStringProperty,
      a11y.controls.showMarkerTraceHelpStringProperty,
    );
    const insideCheckbox = createCheckbox(
      model.showInsideProperty,
      strings.showInsideStringProperty,
      a11y.controls.showInsideHelpStringProperty,
    );
    const verdictProperty = createVerdictProperty(model);
    const checkButton = createPushButton(common.checkStringProperty, a11y.controls.checkHelpStringProperty, () => {
      model.checkMarker();
      checkButton.addAccessibleContextResponse(verdictProperty.value);
    });

    super(
      panelColumn([
        caseControl,
        angleControl,
        scanButton,
        traceCheckbox,
        insideCheckbox,
        createHeading(strings.taskStringProperty),
        checkButton,
        createVerdictText(
          verdictProperty,
          new DerivedProperty([model.verdictProperty], (verdict) => verdict?.kind === "found"),
        ),
      ]),
      { minWidth: CONTROL_PANEL_WIDTH, maxWidth: CONTROL_PANEL_WIDTH },
    );
    this.focusOrder = [caseControl, angleControl, scanButton, traceCheckbox, insideCheckbox, checkButton];
  }
}
