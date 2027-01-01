/**
 * ScanLogNode.ts
 *
 * A table of the latest scans, so that ways of dividing the budget can be compared.
 */

import { Multilink } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { GridBox, type Node, Text, VBox } from "scenerystack/scenery";
import ComputedTomographyColors from "../../ComputedTomographyColors.js";
import { FONTS } from "../../ComputedTomographyConstants.js";
import { createStatusText } from "../../common/view/createScreenControls.js";
import { createText } from "../../common/view/createText.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { ExposureBudgetModel } from "../model/ExposureBudgetModel.js";
import { formatAttenuation } from "./exposureDescriptions.js";

const COLUMN_GAP = 10;
const NOTE_HEIGHT = 70;

export class ScanLogNode extends VBox {
  public constructor(model: ExposureBudgetModel, width: number) {
    const strings = StringManager.getInstance().getExposureBudgetStrings();
    const common = StringManager.getInstance().getCommonStrings();
    const headings = [
      strings.scanColumnStringProperty,
      common.viewsStringProperty,
      strings.photonsColumnStringProperty,
      strings.electronicsColumnStringProperty,
      strings.grainColumnStringProperty,
    ];
    const columnWidth = (width - (headings.length - 1) * COLUMN_GAP) / headings.length;
    const headingNodes = headings.map((heading) => createText(heading, columnWidth, { font: FONTS.SMALL }));
    const grid = new GridBox({ xSpacing: COLUMN_GAP, ySpacing: 8, xAlign: "right", minContentWidth: columnWidth });
    let cells: Node[] = [];
    Multilink.multilink(
      [model.scanLogProperty, strings.onStringProperty, strings.offStringProperty],
      (log, on, off) => {
        const oldCells = cells;
        const rows = log.map((scan) =>
          [
            `${scan.number}`,
            `${scan.viewCount}`,
            toFixed(scan.photonsPerRay, 0),
            scan.hasElectronicNoise ? on : off,
            formatAttenuation(scan.grain),
          ].map(
            (value) =>
              new Text(value, {
                font: FONTS.LABEL,
                fill: ComputedTomographyColors.textColorProperty,
                maxWidth: columnWidth,
              }),
          ),
        );
        cells = rows.flat();
        grid.rows = [headingNodes, ...rows];
        for (const cell of oldCells) {
          cell.dispose();
        }
      },
    );
    super({
      align: "left",
      spacing: 12,
      children: [
        createText(strings.logHeadingStringProperty, width, { font: FONTS.TITLE }),
        createStatusText(strings.grainNoteStringProperty, width, NOTE_HEIGHT),
        grid,
      ],
    });
  }
}
