/**
 * ReconstructionControlPanel.ts
 *
 * The object, how it is scanned, the comparison line, and the question about
 * what limits the filtered image.
 */

import type { Node } from "scenerystack/scenery";
import { CONTROL_PANEL_WIDTH } from "../../ComputedTomographyConstants.js";
import { ComputedTomographyPanel } from "../../common/ComputedTomographyPanel.js";
import { createPredictionControls } from "../../common/view/createPredictionControls.js";
import { createHeading, createNumberControl, createRadioGroup, panelColumn } from "../../common/view/panelControls.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { PhantomName } from "../model/phantoms.js";
import type { ReconstructionModel, Remedy } from "../model/ReconstructionModel.js";
import { createIsCorrectProperty, createVerdictProperty } from "./reconstructionDescriptions.js";

export class ReconstructionControlPanel extends ComputedTomographyPanel {
  /** Focusable controls in traversal order. */
  public readonly focusOrder: Node[];

  public constructor(model: ReconstructionModel) {
    const common = StringManager.getInstance().getCommonStrings();
    const strings = StringManager.getInstance().getReconstructionStrings();
    const controls = StringManager.getInstance().getReconstructionA11yStrings().controls;

    const objectGroup = createRadioGroup<PhantomName>(
      model.phantomProperty,
      [
        { value: "rod", label: strings.rodStringProperty },
        { value: "chest", label: strings.chestStringProperty },
        { value: "pins", label: strings.pinsStringProperty },
      ],
      strings.objectStringProperty,
      controls.objectHelpStringProperty,
    );
    const viewsControl = createNumberControl({
      title: common.viewsStringProperty,
      property: model.viewCountProperty,
      range: model.viewCountProperty.range,
      delta: 4,
      decimalPlaces: 0,
      helpText: controls.viewsHelpStringProperty,
    });
    const coverageControl = createNumberControl({
      title: strings.coverageStringProperty,
      property: model.coverageProperty,
      range: model.coverageProperty.range,
      delta: 10,
      decimalPlaces: 0,
      valuePattern: common.degreesPatternStringProperty,
      helpText: controls.coverageHelpStringProperty,
    });
    const lineControl = createNumberControl({
      title: strings.lineHeightStringProperty,
      property: model.lineHeightProperty,
      range: model.lineHeightProperty.range,
      delta: 0.5,
      decimalPlaces: 1,
      valuePattern: common.centimetersPatternStringProperty,
      helpText: controls.lineHeightHelpStringProperty,
    });
    const isCorrectProperty = createIsCorrectProperty(model);
    const prediction = createPredictionControls<Remedy>({
      prediction: model.prediction,
      question: strings.questionStringProperty,
      choices: [
        { value: "moreViews", label: strings.moreViewsStringProperty },
        { value: "widerRange", label: strings.widerRangeStringProperty },
        { value: "neither", label: strings.neitherStringProperty },
      ],
      helpText: controls.questionHelpStringProperty,
      checkHelpText: controls.checkHelpStringProperty,
      verdictProperty: createVerdictProperty(model, isCorrectProperty),
      isCorrectProperty,
    });

    super(
      panelColumn([
        createHeading(strings.objectStringProperty),
        objectGroup,
        viewsControl,
        coverageControl,
        lineControl,
        ...prediction.rows,
      ]),
      { minWidth: CONTROL_PANEL_WIDTH, maxWidth: CONTROL_PANEL_WIDTH },
    );
    this.focusOrder = [objectGroup, viewsControl, coverageControl, lineControl, ...prediction.focusOrder];
  }
}
