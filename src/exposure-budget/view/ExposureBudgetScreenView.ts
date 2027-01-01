/**
 * ExposureBudgetScreenView.ts
 *
 * The latest image with a log of scans beside it, and controls on the right.
 */

import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import { Node, VBox } from "scenerystack/scenery";
import { ScreenView, type ScreenViewOptions } from "scenerystack/sim";
import { FONTS, PLAY_AREA_WIDTH, SCREEN_VIEW_MARGIN, TITLE_HEIGHT } from "../../ComputedTomographyConstants.js";
import { createBackground, createResetAllButton } from "../../common/view/createScreenControls.js";
import { createText } from "../../common/view/createText.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { ExposureBudgetModel } from "../model/ExposureBudgetModel.js";
import { ExposureBudgetControlPanel } from "./ExposureBudgetControlPanel.js";
import { ExposureBudgetScreenSummaryContent } from "./ExposureBudgetScreenSummaryContent.js";
import { createLatestScanProperty, createProbeTextProperty } from "./exposureDescriptions.js";
import { NoisyImageNode } from "./NoisyImageNode.js";
import { ScanLogNode } from "./ScanLogNode.js";

const IMAGE_SIZE = 430;
const GAP = 18;

export type ExposureBudgetScreenViewOptions = ScreenViewOptions;

export class ExposureBudgetScreenView extends ScreenView {
  public constructor(model: ExposureBudgetModel, providedOptions?: ExposureBudgetScreenViewOptions) {
    const options = optionize<ExposureBudgetScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
      { screenSummaryContent: new ExposureBudgetScreenSummaryContent(model) },
      providedOptions,
    );
    super(options);

    const strings = StringManager.getInstance().getExposureBudgetStrings();
    const commonA11y = StringManager.getInstance().getCommonA11yStrings();

    const title = createText(strings.imageTitleStringProperty, IMAGE_SIZE, {
      font: FONTS.TITLE,
      left: SCREEN_VIEW_MARGIN,
      top: SCREEN_VIEW_MARGIN,
    });
    const probeTextProperty = createProbeTextProperty(model);
    const image = new NoisyImageNode(model, IMAGE_SIZE, probeTextProperty);
    image.x = SCREEN_VIEW_MARGIN;
    image.y = SCREEN_VIEW_MARGIN + TITLE_HEIGHT;

    const readouts = new VBox({
      align: "left",
      spacing: 10,
      left: SCREEN_VIEW_MARGIN,
      top: image.y + IMAGE_SIZE + 12,
      children: [
        createText(probeTextProperty, IMAGE_SIZE),
        createText(strings.tissueStringProperty, IMAGE_SIZE),
        createText(strings.scaleNoteStringProperty, IMAGE_SIZE, { font: FONTS.SMALL }),
      ],
    });

    const log = new ScanLogNode(model, PLAY_AREA_WIDTH - IMAGE_SIZE - GAP);
    log.left = SCREEN_VIEW_MARGIN + IMAGE_SIZE + GAP;
    log.top = SCREEN_VIEW_MARGIN;

    const controlPanel = new ExposureBudgetControlPanel(model, createLatestScanProperty(model));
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
      title,
      image,
      readouts,
      log,
      controlPanel,
      resetAllButton,
    ]) {
      this.addChild(node);
    }
    this.addChild(new Node({ pdomOrder: [image.markerNode, ...controlPanel.focusOrder, resetAllButton] }));
  }
}
