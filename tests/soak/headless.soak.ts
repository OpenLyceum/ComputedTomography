/**
 * By-hand headless soak: npm run test:soak:headless (never in CI).
 *
 * List the screens exactly as main.ts builds them. The harness in
 * tests/helpers/headlessSoak.ts (template-owned) presses every control, sets every slider,
 * steps, switches screens, flips the color profile and locale, presses Reset All, and
 * fails when listener counts, node counts or retained heap rise after every round.
 *
 * Add `actions` for what only this sim can do (record/clear, add/remove objects) and
 * `exclude` for controls that must not be pressed headless.
 */

import { StringProperty } from "scenerystack/axon";
import { Tandem } from "scenerystack/tandem";
import { AttenuationScreen } from "../../src/attenuation/AttenuationScreen.js";
import ComputedTomographyColors from "../../src/ComputedTomographyColors.js";
import { ExposureBudgetScreen } from "../../src/exposure-budget/ExposureBudgetScreen.js";
import { ProjectionsScreen } from "../../src/projections/ProjectionsScreen.js";
import { ReconstructionScreen } from "../../src/reconstruction/ReconstructionScreen.js";
import { describeHeadlessSoak } from "../helpers/headlessSoak.js";

describeHeadlessSoak({
  screens: () => [
    new AttenuationScreen({ name: new StringProperty("Attenuation"), tandem: Tandem.OPT_OUT }),
    new ProjectionsScreen({ name: new StringProperty("Projections"), tandem: Tandem.OPT_OUT }),
    new ReconstructionScreen({ name: new StringProperty("Reconstruction"), tandem: Tandem.OPT_OUT }),
    new ExposureBudgetScreen({ name: new StringProperty("Exposure Budget"), tandem: Tandem.OPT_OUT }),
  ],
  tracked: () => ({ ComputedTomographyColors }),
});
