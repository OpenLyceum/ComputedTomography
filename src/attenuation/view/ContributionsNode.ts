/**
 * ContributionsNode.ts
 *
 * The sum of μx written out layer by layer, and the fraction it leads to.
 */

import { DerivedProperty, PatternStringProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { GridBox, Rectangle, RichText, VBox } from "scenerystack/scenery";
import ComputedTomographyColors from "../../ComputedTomographyColors.js";
import { FONTS } from "../../ComputedTomographyConstants.js";
import { createText } from "../../common/view/createText.js";
import { formatSigned } from "../../common/view/formatSigned.js";
import { StringManager } from "../../i18n/StringManager.js";
import { type AttenuationModel, COEFFICIENTS, MATERIALS } from "../model/AttenuationModel.js";
import { materialColorProperty } from "./materialColors.js";

const SWATCH_SIZE = 14;

export class ContributionsNode extends VBox {
  public constructor(model: AttenuationModel, width: number) {
    const strings = StringManager.getInstance().getAttenuationStrings();
    const fixed = (property: TReadOnlyProperty<number>, decimalPlaces: number) =>
      new DerivedProperty([property], (value) => toFixed(value, decimalPlaces));
    const rows = MATERIALS.map((material) => {
      const thicknessProperty = model.thicknessProperties[material];
      return [
        new Rectangle(0, 0, SWATCH_SIZE, SWATCH_SIZE, {
          fill: materialColorProperty(material),
          stroke: ComputedTomographyColors.graphAxisColorProperty,
        }),
        createText(strings[`${material}StringProperty`], width * 0.34),
        createText(
          new PatternStringProperty(strings.termPatternStringProperty, {
            coefficient: toFixed(COEFFICIENTS[material], 2),
            thickness: fixed(thicknessProperty, 1),
            contribution: new DerivedProperty([thicknessProperty], (thickness) =>
              toFixed(COEFFICIENTS[material] * thickness, 3),
            ),
          }),
          width * 0.54,
        ),
      ];
    });
    const fraction = new RichText(
      new PatternStringProperty(strings.fractionPatternStringProperty, {
        sum: fixed(model.sumProperty, 2),
        fraction: fixed(model.fractionProperty, 3),
      }),
      { font: FONTS.LABEL, fill: ComputedTomographyColors.textColorProperty, maxWidth: width },
    );
    super({
      align: "left",
      spacing: 12,
      children: [
        createText(strings.sumHeadingStringProperty, width, { font: FONTS.TITLE }),
        new GridBox({ xSpacing: 10, ySpacing: 9, xAlign: "left", rows }),
        createText(
          new PatternStringProperty(strings.sumPatternStringProperty, {
            value: new DerivedProperty([model.sumProperty], (sum) => formatSigned(sum, 3)),
          }),
          width,
          { font: FONTS.TITLE },
        ),
        fraction,
        createText(
          new PatternStringProperty(strings.photonsPatternStringProperty, {
            value: new DerivedProperty([model.fractionProperty], (value) => toFixed(1000 * value, 0)),
          }),
          width,
        ),
      ],
    });
  }
}
