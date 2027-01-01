# AGENTS.md — Computed Tomography

Sim-specific context for AI assistants. General SceneryStack guidance: [OpenLyceum/.github/AGENTS.md](https://github.com/OpenLyceum/.github/blob/main/AGENTS.md).
Physics for educators: [doc/model.md](doc/model.md). Architecture, design decisions and test coverage: [doc/implementation-notes.md](doc/implementation-notes.md).

## Project

Computed Tomography (`computed-tomography`) has four screens: Attenuation, Projections, Reconstruction, and Exposure Budget. All four use parallel rays through slices made of discs.

## Key files

| File | Purpose |
|---|---|
| `src/ComputedTomographyConstants.ts` | Ranges, defaults and tolerances |
| `src/common/model/phantom.ts` | Discs and the attenuation along a ray |
| `src/common/model/tomography.ts` | Scans, ramp filter, backprojection, image statistics |
| `src/common/model/photonNoise.ts` | Poisson counting and electronic noise |
| `src/common/view/GrayImageNode.ts` | Grid of numbers drawn as a gray image |
| `src/common/view/GraphNode.ts` | Graph frame that screens add curves and images to |
| `src/common/view/SliceMarkerNode.ts` | Marker that moves by pointer or arrow keys |
| `src/projections/model/ProjectionsModel.ts` | Recorded views and the judgment of the marker |
| `src/reconstruction/model/ReconstructionModel.ts` | Both images and the diagnosis |
| `src/exposure-budget/model/ExposureBudgetModel.ts` | Budget, scans and their log |

## Accessibility

- The places of the rod and the spot are left out of the screen summaries until they are shown on screen.
- Both hidden-object screens can be solved without seeing the image: the detector positions in Projections and the marker's average in Exposure Budget are given as text and spoken after each move.

## Testing

Run the unit and leak tests with `npm test`, and fuzz with a few seeds: `FUZZ_SEED=n FUZZ_PORT=<free port> npm run test:fuzz:quick`.

## Traps

- **Don't say that more views always cost noise.** With photon noise alone, grain depends on the total number of photons. Only electronic noise gives a best number of views.
- **Image row 0 is the greatest y.** Use `cellIndex(-y)` for a row and `cellIndex(x)` for a column.
- **Angles are degrees in every API.** Convert with `toRadians` only inside the model functions.
- **Keep the gray scales fixed.** Scaling each filtered image to its own range would hide the noise and streaks students compare.
- **Ordinary backprojection has no unit.** Its graph is scaled, and the title says so.
- **The rod must stay the most absorbed ray in every view.** Changing the foam, rod or plug in `hiddenRod.ts` can break this; a test checks all cases.
- **Changing `createHiddenRod` or `createHiddenSpot` changes every case number**, and teachers may have written those down.
- **`SPLIT_RANGE` and `VIEW_COUNT_RANGE` go in steps of 6 and 4.** Other values cannot be set with the sliders.
- The Simulation preferences tab is empty; `ComputedTomographyPreferencesNode` gives its content 1 × 1 bounds so keyboard focus highlights do not assert.

## Compliance carve-outs

None yet.
