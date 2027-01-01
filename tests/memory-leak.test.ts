/**
 * Memory-leak regression suite (fleet standard).
 *
 * List every model/view object that links Properties, adds listeners, or owns child
 * nodes, with a factory that builds a fresh instance. The shared harness in
 * tests/helpers/memoryLeak.ts (template-owned) checks that each one is garbage
 * collected after dispose() and leaves no survivors across repeated cycles
 * (idempotentDispose: true also checks a second dispose()). Add sim-specific leak
 * tests below using forceGC().
 */

import { AttenuationModel } from "../src/attenuation/model/AttenuationModel.js";
import { ChoiceCheck } from "../src/common/model/ChoiceCheck.js";
import { ExposureBudgetModel } from "../src/exposure-budget/model/ExposureBudgetModel.js";
import { ProjectionsModel } from "../src/projections/model/ProjectionsModel.js";
import { ReconstructionModel } from "../src/reconstruction/model/ReconstructionModel.js";
import { describeDisposalLeaks } from "./helpers/memoryLeak.js";

describeDisposalLeaks([
  { name: "ChoiceCheck", create: () => new ChoiceCheck<string>("a") },
  { name: "AttenuationModel", create: () => new AttenuationModel() },
  { name: "ProjectionsModel", create: () => new ProjectionsModel() },
  { name: "ReconstructionModel", create: () => new ReconstructionModel() },
  { name: "ExposureBudgetModel", create: () => new ExposureBudgetModel() },
]);
