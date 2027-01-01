# Implementation notes — Computed Tomography

Developer-facing notes for `computed-tomography`. The physics and every configured number are described for educators
in [model.md](model.md).

## Architecture

```
src/
  common/model/phantom.ts       slices made of discs; exact attenuation along a ray
  common/model/tomography.ts    scans, ramp filter, backprojection, image statistics
  common/model/photonNoise.ts   Poisson counting and electronic noise
  common/model/ChoiceCheck.ts   a multiple-choice answer with a separate submitted copy
  common/view/                  gray image, graph frame, slice marker, control factories
  attenuation/                  AttenuationModel; beam, depth graphs, written-out sum
  projections/                  hiddenRod, ProjectionsModel; scanner, sinogram, present view
  reconstruction/               phantoms, ReconstructionModel; three images, line graph
  exposure-budget/              hiddenSpot, ExposureBudgetModel; noisy image, scan log
```

- There is no clock. Every screen is a function of its settings, so the models have no `step`.
- Screens with feedback have a `*Descriptions.ts` module that builds localized text once for the panel, the spoken
  response and the screen summary.

## Key design decisions

- **Exact data.** Phantoms are discs, so ideal readings come from chord lengths and not from a pixel image. Artifacts on
  screen come from the scan, not from how the object was drawn.
- **Sampled ramp kernel.** The filter uses the kernel's exact sample values in space. Sampling |f| in frequency would shift the
  average level of the image.
- **Image rows.** Row 0 is the greatest y. `rowAt`, `circleStatistics` and `rasterize` share that rule, and a test uses a disc that is off
  center by different amounts in x and y to catch a mirrored image.
- **Fixed gray scales.** Filtered images keep one scale, so noise and streaks can be compared between settings. Only the ordinary
  image is scaled to its own maximum, and its note says so.
- **The diagnosis is calculated.** `diagnose` reconstructs both remedies and compares the errors. It runs only when an
  answer is submitted, because it takes four reconstructions.
- **Verdicts come from the evidence.** In Projections a wrong marker is told the recorded view it misses most. A marker that
  fits the recorded views without being settled by them gets "ambiguous".
- **The sweep records.** Moving the angle slider records all the views between the old and new angles, as a turning scanner would.
- **Repeatable noise.** The seed of a scan is its case and its number within the case, so a class sees the same images.
- **Beam shading.** Each depth step lays a faint shade from there to the detector. The shades multiply, so the drawn
  brightness is the transmitted fraction, and there are no seams between steps.
- **Lifetime.** View nodes live as long as the sim and have no `dispose`. The models define one and are in the leak suite.

## Testing

- `tests/common/model/` checks rays, filtered values and positions, the halo of ordinary backprojection, and the size of the noise.
- `tests/**/model/*.test.ts` covers each screen's model. All 40 cases of both hidden-object screens are checked to be solvable, and the
  trade-off between views and noise is measured with and without electronic noise.
- `tests/memory-leak.test.ts` covers the models.
- Fuzz with a free port: `FUZZ_SEED=n FUZZ_PORT=5299 npm run test:fuzz:quick`.
