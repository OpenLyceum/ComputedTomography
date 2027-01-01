/**
 * ReconstructionScreen.ts
 *
 * The top-level Screen component. It wires together the model and view
 * factories and passes screen-level options (name, background color, tandem)
 * to the parent Screen class.
 *
 * Registered in the screens array in src/main.ts. Its home-screen and navigation-bar
 * icons come from createReconstructionIcon() in src/common/ComputedTomographyScreenIcons.ts
 * (see doc/multi-screen.md).
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import ComputedTomographyColors from "../ComputedTomographyColors.js";
import { createReconstructionIcon } from "../common/ComputedTomographyScreenIcons.js";
import { ReconstructionModel } from "./model/ReconstructionModel.js";
import { ReconstructionKeyboardHelpContent } from "./view/ReconstructionKeyboardHelpContent.js";
import { ReconstructionScreenView } from "./view/ReconstructionScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type ReconstructionScreenOptions = ScreenOptions & { tandem: Tandem };

export class ReconstructionScreen extends Screen<ReconstructionModel, ReconstructionScreenView> {
  public constructor(options: ReconstructionScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () => new ReconstructionModel(),
      // View factory — receives the model instance
      (model) =>
        new ReconstructionScreenView(model, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<ReconstructionScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: ComputedTomographyColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new ReconstructionKeyboardHelpContent(),
          homeScreenIcon: createReconstructionIcon(),
          navigationBarIcon: createReconstructionIcon(),
        },
        options,
      ),
    );
  }
}
