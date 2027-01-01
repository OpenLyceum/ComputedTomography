/**
 * ReconstructionScreenView.ts
 *
 * The object and its two images side by side above a graph along one line, with
 * controls on the right.
 */

import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import { Node } from "scenerystack/scenery";
import { ScreenView, type ScreenViewOptions } from "scenerystack/sim";
import ComputedTomographyColors from "../../ComputedTomographyColors.js";
import {
  IMAGE_WHITE_LEVEL,
  PLAY_AREA_WIDTH,
  SCREEN_VIEW_MARGIN,
  TITLE_HEIGHT,
} from "../../ComputedTomographyConstants.js";
import { createBackground, createResetAllButton } from "../../common/view/createScreenControls.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { ReconstructionModel } from "../model/ReconstructionModel.js";
import { LineGraphNode } from "./LineGraphNode.js";
import { ReconstructionControlPanel } from "./ReconstructionControlPanel.js";
import { ReconstructionScreenSummaryContent } from "./ReconstructionScreenSummaryContent.js";
import { SliceImageNode } from "./SliceImageNode.js";

const GAP = 14;
const IMAGE_SIZE = (PLAY_AREA_WIDTH - 2 * GAP) / 3;
/** Height of the note under each image, and space before the graph. */
const NOTE_HEIGHT = 40;

export type ReconstructionScreenViewOptions = ScreenViewOptions;

export class ReconstructionScreenView extends ScreenView {
  public constructor(model: ReconstructionModel, providedOptions?: ReconstructionScreenViewOptions) {
    const options = optionize<ReconstructionScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
      { screenSummaryContent: new ReconstructionScreenSummaryContent(model) },
      providedOptions,
    );
    super(options);

    const strings = StringManager.getInstance().getReconstructionStrings();
    const commonA11y = StringManager.getInstance().getCommonA11yStrings();

    const shared = { size: IMAGE_SIZE, lineHeightProperty: model.lineHeightProperty };
    const images = [
      new SliceImageNode({
        ...shared,
        title: strings.objectStringProperty,
        note: strings.fixedScaleStringProperty,
        color: ComputedTomographyColors.objectCurveColorProperty,
        imageProperty: model.objectImageProperty,
        whiteLevel: IMAGE_WHITE_LEVEL,
      }),
      new SliceImageNode({
        ...shared,
        title: strings.ordinaryTitleStringProperty,
        note: strings.relativeScaleStringProperty,
        color: ComputedTomographyColors.ordinaryCurveColorProperty,
        imageProperty: model.ordinaryImageProperty,
        whiteLevel: 1,
      }),
      new SliceImageNode({
        ...shared,
        title: strings.filteredTitleStringProperty,
        note: strings.fixedScaleStringProperty,
        color: ComputedTomographyColors.filteredCurveColorProperty,
        imageProperty: model.filteredImageProperty,
        whiteLevel: IMAGE_WHITE_LEVEL,
      }),
    ];
    images.forEach((image, i) => {
      image.x = SCREEN_VIEW_MARGIN + i * (IMAGE_SIZE + GAP);
      image.y = SCREEN_VIEW_MARGIN;
    });

    const graphTop = SCREEN_VIEW_MARGIN + TITLE_HEIGHT + IMAGE_SIZE + NOTE_HEIGHT;
    const graph = new LineGraphNode(model, PLAY_AREA_WIDTH, this.layoutBounds.maxY - SCREEN_VIEW_MARGIN - graphTop);
    graph.x = SCREEN_VIEW_MARGIN;
    graph.y = graphTop;

    const controlPanel = new ReconstructionControlPanel(model);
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

    for (const node of [createBackground(this.layoutBounds), ...images, graph, controlPanel, resetAllButton]) {
      this.addChild(node);
    }
    this.addChild(new Node({ pdomOrder: [...controlPanel.focusOrder, resetAllButton] }));
  }
}
