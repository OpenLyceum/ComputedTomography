/**
 * AttenuationScreenView.ts
 *
 * The beam and its layers above a graph with the same depth scale and the sum
 * of contributions, with controls on the right.
 */

import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import { Node } from "scenerystack/scenery";
import { ScreenView, type ScreenViewOptions } from "scenerystack/sim";
import { PLAY_AREA_WIDTH, SCREEN_VIEW_MARGIN, TITLE_HEIGHT } from "../../ComputedTomographyConstants.js";
import { createBackground, createResetAllButton } from "../../common/view/createScreenControls.js";
import { LEFT_GUTTER } from "../../common/view/GraphNode.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { AttenuationModel } from "../model/AttenuationModel.js";
import { AttenuationControlPanel } from "./AttenuationControlPanel.js";
import { AttenuationScreenSummaryContent } from "./AttenuationScreenSummaryContent.js";
import { BeamNode } from "./BeamNode.js";
import { ContributionsNode } from "./ContributionsNode.js";
import { DEPTH_RANGE, DepthGraphNode } from "./DepthGraphNode.js";

/** Pixels per cm of depth. */
const SCALE = 21;
const BEAM_VIEW_HEIGHT = 190;
const GAP = 20;
const GRAPH_WIDTH = LEFT_GUTTER + DEPTH_RANGE.getLength() * SCALE;

export type AttenuationScreenViewOptions = ScreenViewOptions;

export class AttenuationScreenView extends ScreenView {
  public constructor(model: AttenuationModel, providedOptions?: AttenuationScreenViewOptions) {
    const options = optionize<AttenuationScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
      { screenSummaryContent: new AttenuationScreenSummaryContent(model) },
      providedOptions,
    );
    super(options);

    const strings = StringManager.getInstance().getAttenuationStrings();
    const commonA11y = StringManager.getInstance().getCommonA11yStrings();

    const beam = new BeamNode(model, PLAY_AREA_WIDTH, BEAM_VIEW_HEIGHT, LEFT_GUTTER, SCALE);
    beam.x = SCREEN_VIEW_MARGIN;
    beam.y = SCREEN_VIEW_MARGIN;

    const lowerTop = SCREEN_VIEW_MARGIN + BEAM_VIEW_HEIGHT + GAP;
    const graphHeight = this.layoutBounds.maxY - SCREEN_VIEW_MARGIN - lowerTop;
    const graphs = new Node({
      x: SCREEN_VIEW_MARGIN,
      y: lowerTop,
      children: [
        new DepthGraphNode(model, "fraction", strings.fractionGraphStringProperty, GRAPH_WIDTH, graphHeight),
        new DepthGraphNode(model, "sum", strings.sumGraphStringProperty, GRAPH_WIDTH, graphHeight),
      ],
    });
    const contributions = new ContributionsNode(model, PLAY_AREA_WIDTH - GRAPH_WIDTH - GAP);
    contributions.left = SCREEN_VIEW_MARGIN + GRAPH_WIDTH + GAP;
    contributions.top = lowerTop + TITLE_HEIGHT;

    const controlPanel = new AttenuationControlPanel(model);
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
      beam,
      graphs,
      contributions,
      controlPanel,
      resetAllButton,
    ]) {
      this.addChild(node);
    }
    this.addChild(new Node({ pdomOrder: [...controlPanel.focusOrder, resetAllButton] }));
  }
}
