/**
 * ExposureBudgetScreen.ts
 *
 * The top-level Screen component. It wires together the model and view
 * factories and passes screen-level options (name, background color, tandem)
 * to the parent Screen class.
 *
 * Registered in the screens array in src/main.ts. Its home-screen and navigation-bar
 * icons come from createExposureBudgetIcon() in src/common/ComputedTomographyScreenIcons.ts
 * (see doc/multi-screen.md).
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import ComputedTomographyColors from "../ComputedTomographyColors.js";
import { createExposureBudgetIcon } from "../common/ComputedTomographyScreenIcons.js";
import { ExposureBudgetModel } from "./model/ExposureBudgetModel.js";
import { ExposureBudgetKeyboardHelpContent } from "./view/ExposureBudgetKeyboardHelpContent.js";
import { ExposureBudgetScreenView } from "./view/ExposureBudgetScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type ExposureBudgetScreenOptions = ScreenOptions & { tandem: Tandem };

export class ExposureBudgetScreen extends Screen<ExposureBudgetModel, ExposureBudgetScreenView> {
  public constructor(options: ExposureBudgetScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () => new ExposureBudgetModel(),
      // View factory — receives the model instance
      (model) =>
        new ExposureBudgetScreenView(model, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<ExposureBudgetScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: ComputedTomographyColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new ExposureBudgetKeyboardHelpContent(),
          homeScreenIcon: createExposureBudgetIcon(),
          navigationBarIcon: createExposureBudgetIcon(),
        },
        options,
      ),
    );
  }
}
