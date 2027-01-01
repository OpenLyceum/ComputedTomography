/**
 * AttenuationControlPanel.ts
 *
 * Layer thicknesses and order, the choice of graph, and the prediction about doubling.
 */

import { DerivedProperty } from "scenerystack/axon";
import type { Node } from "scenerystack/scenery";
import { CONTROL_PANEL_WIDTH } from "../../ComputedTomographyConstants.js";
import { ComputedTomographyPanel } from "../../common/ComputedTomographyPanel.js";
import { createPredictionControls } from "../../common/view/createPredictionControls.js";
import {
  createCheckbox,
  createHeading,
  createNumberControl,
  createRadioGroup,
  panelColumn,
} from "../../common/view/panelControls.js";
import { StringManager } from "../../i18n/StringManager.js";
import {
  type AttenuationModel,
  type DoublingPrediction,
  type GraphQuantity,
  MATERIALS,
} from "../model/AttenuationModel.js";
import { createVerdictProperty } from "./attenuationDescriptions.js";

const THICKNESS_STEP = 0.5;

export class AttenuationControlPanel extends ComputedTomographyPanel {
  /** Focusable controls in traversal order. */
  public readonly focusOrder: Node[];

  public constructor(model: AttenuationModel) {
    const strings = StringManager.getInstance().getAttenuationStrings();
    const controls = StringManager.getInstance().getAttenuationA11yStrings().controls;

    const thicknessControls = MATERIALS.map((material) =>
      createNumberControl({
        title: strings[`${material}StringProperty`],
        property: model.thicknessProperties[material],
        range: model.thicknessProperties[material].range,
        delta: THICKNESS_STEP,
        decimalPlaces: 1,
        valuePattern: StringManager.getInstance().getCommonStrings().centimetersPatternStringProperty,
        helpText: controls.thicknessHelpStringProperty,
      }),
    );
    const orderCheckbox = createCheckbox(
      model.isReversedProperty,
      strings.boneFirstStringProperty,
      controls.boneFirstHelpStringProperty,
    );
    const graphGroup = createRadioGroup<GraphQuantity>(
      model.graphQuantityProperty,
      [
        { value: "fraction", label: strings.fractionGraphStringProperty },
        { value: "sum", label: strings.sumGraphStringProperty },
      ],
      strings.graphHeadingStringProperty,
      controls.graphHelpStringProperty,
    );
    const prediction = createPredictionControls<DoublingPrediction>({
      prediction: model.prediction,
      question: strings.questionStringProperty,
      choices: [
        { value: "half", label: strings.halfStringProperty },
        { value: "squared", label: strings.squaredStringProperty },
        { value: "same", label: strings.sameStringProperty },
      ],
      helpText: controls.questionHelpStringProperty,
      checkHelpText: controls.checkHelpStringProperty,
      verdictProperty: createVerdictProperty(model),
      isCorrectProperty: new DerivedProperty(
        [model.prediction.submittedProperty, model.sumProperty],
        (submitted) => submitted !== null && model.isCorrect(submitted),
      ),
    });

    super(
      panelColumn([
        createHeading(strings.thicknessHeadingStringProperty),
        ...thicknessControls,
        orderCheckbox,
        createHeading(strings.graphHeadingStringProperty),
        graphGroup,
        ...prediction.rows,
      ]),
      { minWidth: CONTROL_PANEL_WIDTH, maxWidth: CONTROL_PANEL_WIDTH },
    );
    this.focusOrder = [...thicknessControls, orderCheckbox, graphGroup, ...prediction.focusOrder];
  }
}
