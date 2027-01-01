/**
 * ProjectionsScreen.ts
 *
 * The top-level Screen component. It wires together the model and view
 * factories and passes screen-level options (name, background color, tandem)
 * to the parent Screen class.
 *
 * Registered in the screens array in src/main.ts. Its home-screen and navigation-bar
 * icons come from createProjectionsIcon() in src/common/ComputedTomographyScreenIcons.ts
 * (see doc/multi-screen.md).
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import ComputedTomographyColors from "../ComputedTomographyColors.js";
import { createProjectionsIcon } from "../common/ComputedTomographyScreenIcons.js";
import { ProjectionsModel } from "./model/ProjectionsModel.js";
import { ProjectionsKeyboardHelpContent } from "./view/ProjectionsKeyboardHelpContent.js";
import { ProjectionsScreenView } from "./view/ProjectionsScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type ProjectionsScreenOptions = ScreenOptions & { tandem: Tandem };

export class ProjectionsScreen extends Screen<ProjectionsModel, ProjectionsScreenView> {
  public constructor(options: ProjectionsScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () => new ProjectionsModel(),
      // View factory — receives the model instance
      (model) =>
        new ProjectionsScreenView(model, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<ProjectionsScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: ComputedTomographyColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new ProjectionsKeyboardHelpContent(),
          homeScreenIcon: createProjectionsIcon(),
          navigationBarIcon: createProjectionsIcon(),
        },
        options,
      ),
    );
  }
}
