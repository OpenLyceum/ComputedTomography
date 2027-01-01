/**
 * ExposureBudgetControlPanel.ts
 *
 * The case, the budget and how it is divided, and the check of the marker's place.
 */

import { DerivedProperty, PatternStringProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import type { Node } from "scenerystack/scenery";
import { CONTROL_PANEL_WIDTH } from "../../ComputedTomographyConstants.js";
import { ComputedTomographyPanel } from "../../common/ComputedTomographyPanel.js";
import { createCaseControl } from "../../common/view/createCaseControl.js";
import { createPushButton } from "../../common/view/createPushButton.js";
import { createText } from "../../common/view/createText.js";
import { createVerdictText } from "../../common/view/createVerdictText.js";
import {
  createCheckbox,
  createHeading,
  createNumberControl,
  createRadioGroup,
  panelColumn,
} from "../../common/view/panelControls.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { Budget, ExposureBudgetModel } from "../model/ExposureBudgetModel.js";
import { createVerdictProperty } from "./exposureDescriptions.js";

export class ExposureBudgetControlPanel extends ComputedTomographyPanel {
  /** Focusable controls in traversal order. */
  public readonly focusOrder: Node[];

  /** @param latestScanProperty - describes the newest scan */
  public constructor(model: ExposureBudgetModel, latestScanProperty: TReadOnlyProperty<string>) {
    const common = StringManager.getInstance().getCommonStrings();
    const strings = StringManager.getInstance().getExposureBudgetStrings();
    const controls = StringManager.getInstance().getExposureBudgetA11yStrings().controls;

    const caseControl = createCaseControl(model);
    const budgetGroup = createRadioGroup<Budget>(
      model.budgetProperty,
      [
        { value: "low", label: strings.lowBudgetStringProperty },
        { value: "medium", label: strings.mediumBudgetStringProperty },
        { value: "high", label: strings.highBudgetStringProperty },
      ],
      strings.budgetHeadingStringProperty,
      controls.budgetHelpStringProperty,
    );
    const viewsControl = createNumberControl({
      title: common.viewsStringProperty,
      property: model.viewCountProperty,
      range: model.viewCountProperty.range,
      delta: 6,
      decimalPlaces: 0,
      helpText: controls.viewsHelpStringProperty,
    });
    const noiseCheckbox = createCheckbox(
      model.hasElectronicNoiseProperty,
      strings.electronicNoiseStringProperty,
      controls.electronicNoiseHelpStringProperty,
    );
    const scanButton = createPushButton(strings.scanStringProperty, controls.scanHelpStringProperty, () => {
      model.scan();
      scanButton.addAccessibleContextResponse(latestScanProperty.value);
    });
    const verdictProperty = createVerdictProperty(model);
    const checkButton = createPushButton(common.checkStringProperty, controls.checkHelpStringProperty, () => {
      model.checkMarker();
      checkButton.addAccessibleContextResponse(verdictProperty.value);
    });

    super(
      panelColumn([
        caseControl,
        createHeading(strings.budgetHeadingStringProperty),
        budgetGroup,
        viewsControl,
        createText(
          new PatternStringProperty(strings.photonsPatternStringProperty, {
            value: new DerivedProperty([model.photonsPerRayProperty], (photons) => toFixed(photons, 0)),
          }),
          CONTROL_PANEL_WIDTH - 24,
        ),
        noiseCheckbox,
        scanButton,
        createHeading(strings.taskStringProperty),
        checkButton,
        createVerdictText(
          verdictProperty,
          new DerivedProperty([model.verdictProperty], (verdict) => verdict === "found"),
        ),
      ]),
      { minWidth: CONTROL_PANEL_WIDTH, maxWidth: CONTROL_PANEL_WIDTH },
    );
    this.focusOrder = [caseControl, budgetGroup, viewsControl, noiseCheckbox, scanButton, checkButton];
  }
}
