/**
 * createCaseControl.ts
 *
 * Chooses a numbered hidden object and says which one is showing.
 */

import { type NumberProperty, PatternStringProperty } from "scenerystack/axon";
import type { NumberControl } from "scenerystack/scenery-phet";
import { Utterance } from "scenerystack/utterance-queue";
import { StringManager } from "../../i18n/StringManager.js";
import { createNumberControl } from "./panelControls.js";

/** @param model - `isResetting` is true during Reset All, which has its own announcement */
export function createCaseControl(model: { caseProperty: NumberProperty; isResetting: boolean }): NumberControl {
  const a11y = StringManager.getInstance().getCommonA11yStrings();
  const control = createNumberControl({
    title: StringManager.getInstance().getCommonStrings().caseStringProperty,
    property: model.caseProperty,
    range: model.caseProperty.range,
    delta: 1,
    decimalPlaces: 0,
    helpText: a11y.caseHelpStringProperty,
  });
  // One utterance, so dragging the slider through many cases speaks only the last one.
  const utterance = new Utterance({
    alert: new PatternStringProperty(a11y.casePatternStringProperty, { case: model.caseProperty }),
    alertStableDelay: 400,
  });
  model.caseProperty.lazyLink(() => {
    if (!model.isResetting) {
      control.addAccessibleContextResponse(utterance);
    }
  });
  return control;
}
