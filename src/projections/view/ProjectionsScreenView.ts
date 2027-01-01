/**
 * ProjectionsScreenView.ts
 *
 * The scanner beside the sinogram, with the present view and its readouts below,
 * and controls on the right.
 */

import { DerivedProperty, PatternStringProperty } from "scenerystack/axon";
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import { Node, VBox } from "scenerystack/scenery";
import { ScreenView, type ScreenViewOptions } from "scenerystack/sim";
import { FONTS, PLAY_AREA_WIDTH, SCREEN_VIEW_MARGIN, TITLE_HEIGHT } from "../../ComputedTomographyConstants.js";
import { createBackground, createResetAllButton } from "../../common/view/createScreenControls.js";
import { createText } from "../../common/view/createText.js";
import { formatSigned } from "../../common/view/formatSigned.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { ProjectionsModel } from "../model/ProjectionsModel.js";
import { ProjectionsControlPanel } from "./ProjectionsControlPanel.js";
import { ProjectionsScreenSummaryContent } from "./ProjectionsScreenSummaryContent.js";
import { ScannerNode } from "./ScannerNode.js";
import { SinogramNode } from "./SinogramNode.js";
import { ViewProfileNode } from "./ViewProfileNode.js";

const SCANNER_SIZE = 350;
const GAP = 16;
const RIGHT_COLUMN_WIDTH = PLAY_AREA_WIDTH - SCANNER_SIZE - GAP;

export type ProjectionsScreenViewOptions = ScreenViewOptions;

export class ProjectionsScreenView extends ScreenView {
  public constructor(model: ProjectionsModel, providedOptions?: ProjectionsScreenViewOptions) {
    const options = optionize<ProjectionsScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
      { screenSummaryContent: new ProjectionsScreenSummaryContent(model) },
      providedOptions,
    );
    super(options);

    const strings = StringManager.getInstance().getProjectionsStrings();
    const commonA11y = StringManager.getInstance().getCommonA11yStrings();

    const scannerTitle = createText(strings.scannerTitleStringProperty, SCANNER_SIZE, {
      font: FONTS.TITLE,
      left: SCREEN_VIEW_MARGIN,
      top: SCREEN_VIEW_MARGIN,
    });
    const scanner = new ScannerNode(model, SCANNER_SIZE);
    scanner.x = SCREEN_VIEW_MARGIN;
    scanner.y = SCREEN_VIEW_MARGIN + TITLE_HEIGHT;

    const rightColumnX = SCREEN_VIEW_MARGIN + SCANNER_SIZE + GAP;
    const sinogram = new SinogramNode(model, RIGHT_COLUMN_WIDTH, TITLE_HEIGHT + SCANNER_SIZE);
    sinogram.x = rightColumnX;
    sinogram.y = SCREEN_VIEW_MARGIN;

    const lowerTop = scanner.y + SCANNER_SIZE + GAP;
    const profile = new ViewProfileNode(model, SCANNER_SIZE, this.layoutBounds.maxY - SCREEN_VIEW_MARGIN - lowerTop);
    profile.x = SCREEN_VIEW_MARGIN;
    profile.y = lowerTop;

    const readouts = new VBox({
      align: "left",
      spacing: 12,
      left: rightColumnX + GAP,
      top: lowerTop + TITLE_HEIGHT,
      children: [
        createText(
          new PatternStringProperty(strings.strongestPatternStringProperty, {
            value: new DerivedProperty([model.strongestPositionProperty], (position) => formatSigned(position, 1)),
          }),
          RIGHT_COLUMN_WIDTH - GAP,
        ),
        createText(
          new PatternStringProperty(strings.markerRayPatternStringProperty, {
            value: new DerivedProperty([model.markerPositionProperty], (position) => formatSigned(position, 1)),
          }),
          RIGHT_COLUMN_WIDTH - GAP,
        ),
        createText(
          new PatternStringProperty(strings.markerPatternStringProperty, {
            x: new DerivedProperty([model.markerProperty], ({ x }) => formatSigned(x, 2)),
            y: new DerivedProperty([model.markerProperty], ({ y }) => formatSigned(y, 2)),
          }),
          RIGHT_COLUMN_WIDTH - GAP,
        ),
      ],
    });

    const controlPanel = new ProjectionsControlPanel(model);
    controlPanel.right = this.layoutBounds.maxX - SCREEN_VIEW_MARGIN;
    controlPanel.top = SCREEN_VIEW_MARGIN;

    const resetAllButton = createResetAllButton(
      this.layoutBounds,
      commonA11y.resetAllHelpStringProperty,
      commonA11y.resetAllStringProperty,
      () => {
        this.interruptSubtreeInput();
        model.reset();
      },
    );

    for (const node of [
      createBackground(this.layoutBounds),
      scannerTitle,
      scanner,
      sinogram,
      profile,
      readouts,
      controlPanel,
      resetAllButton,
    ]) {
      this.addChild(node);
    }
    this.addChild(new Node({ pdomOrder: [scanner.markerNode, ...controlPanel.focusOrder, resetAllButton] }));
  }
}
