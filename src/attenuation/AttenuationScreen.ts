/**
 * AttenuationScreen.ts
 *
 * The top-level Screen component. It wires together the model and view
 * factories and passes screen-level options (name, background color, tandem)
 * to the parent Screen class.
 *
 * Registered in the screens array in src/main.ts. Its home-screen and navigation-bar
 * icons come from createAttenuationIcon() in src/common/ComputedTomographyScreenIcons.ts
 * (see doc/multi-screen.md).
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import ComputedTomographyColors from "../ComputedTomographyColors.js";
import { createAttenuationIcon } from "../common/ComputedTomographyScreenIcons.js";
import { AttenuationModel } from "./model/AttenuationModel.js";
import { AttenuationKeyboardHelpContent } from "./view/AttenuationKeyboardHelpContent.js";
import { AttenuationScreenView } from "./view/AttenuationScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type AttenuationScreenOptions = ScreenOptions & { tandem: Tandem };

export class AttenuationScreen extends Screen<AttenuationModel, AttenuationScreenView> {
  public constructor(options: AttenuationScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () => new AttenuationModel(),
      // View factory — receives the model instance
      (model) =>
        new AttenuationScreenView(model, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<AttenuationScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: ComputedTomographyColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new AttenuationKeyboardHelpContent(),
          homeScreenIcon: createAttenuationIcon(),
          navigationBarIcon: createAttenuationIcon(),
        },
        options,
      ),
    );
  }
}
