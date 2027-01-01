# Model — Computed Tomography

Educator-facing description of what this simulation models. For the code, see
[implementation-notes.md](implementation-notes.md).

## Overview

A CT scanner never sees the inside of an object directly. It measures how much X-rays fade along many lines, and a
calculation turns those measurements into a picture of a slice. Students should leave able to

- turn a transmitted fraction into a sum of μ × thickness, and say why the order of the layers does not matter;
- locate an object from its trace in a sinogram;
- tell the streaks of too few views from the smeared edges of missing angles;
- explain when dividing a fixed number of photons among more views stops helping.

Lengths are in cm and attenuation coefficients μ in cm⁻¹, written "per cm" on screen.

## Attenuation

| Layer | μ (cm⁻¹) | Thickness |
|---|---|---|
| Lung | 0.05 | 0 to 8 cm |
| Soft tissue | 0.20 | 0 to 8 cm |
| Bone | 0.50 | 0 to 4 cm |

The fraction of photons left is T = exp(−Σ μx). Each layer multiplies the fraction, so each adds one term to the sum.
Doubling every thickness doubles the sum and squares T. The coefficients are rounded values for photons near 70 keV.

## Projections

A source and detector turn around a foam cylinder (radius 8.5 cm) that hides a dense rod and a wider, less dense plug.
Each view at angle θ has parallel rays. The ray at detector position s holds the points with

x cos θ + y sin θ = s,

so a small object leaves a sine-shaped trace in the sinogram. The view at 0° gives x and the view at 90° gives y. Views
are 3° apart from 0° to 177°; at 180° the same rays are measured again from the other end.

The marker counts as on the rod within 0.5 cm. One view cannot settle the rod's place, because every point along
the ray fits it, and the simulation says so. Each of the 40 case numbers always hides the same object.

## Reconstruction

Both images use the same noise-free scan.

- **Ordinary backprojection** gives each pixel the average of the readings that passed through it. Every object gets a
  broad halo. Its values are not coefficients, so it is drawn with its brightest pixel white, and scaled to match in the graph.
- **Filtered backprojection** first sharpens each view with the ramp filter of Ramachandran and Lakshminarayanan. Its values are
  estimates of μ.

The question "What would help most?" is answered by trying both changes: 180 views over the same range, and the same
number of views over 180°. The feedback gives the typical (root-mean-square) pixel difference from a full scan in each
case. Below 0.01 cm⁻¹ the image counts as close already, and remedies within 10% of each other both count as right.

With the chest slice, 12 views over 180° leave an error of 0.044 cm⁻¹, but 180 views over 90° leave 0.103 cm⁻¹. Missing
angles remove the edges that no ray ran along, and more views over the same range cannot bring them back.

## Exposure Budget

Each detector element gets 0.3, 1 or 3 million photons for the whole scan, divided equally among the views. The number
counted in each reading is random with a Poisson distribution. A spot with μ = 0.230 cm⁻¹ and a radius of 1.2 cm is hidden
in soft tissue with μ = 0.200 cm⁻¹.

**Photon noise alone does not punish extra views.** Each view is noisier, but there are more to average, and the two
effects cancel. Too few views still leave streaks.

**Electronic noise does.** It adds a random error of 40 photons (standard deviation) to every reading, whatever its
size, so it matters most when each reading has few photons. There is then a best number of views. Typical grain with
1 million photons, averaged over several scans:

| Views | Photon noise only | With electronic noise |
|---|---|---|
| 6 | 0.057 | 0.058 |
| 30 | 0.026 | 0.038 |
| 180 | 0.023 | 0.083 |

Grain is the standard deviation of the pixels (cm⁻¹) in even tissue at the center. Single scans vary around these values.

## Simplifications and assumptions

- The rays of a view are parallel. Most medical scanners use a fan or cone of rays, and rearrange or weight the data.
- All photons have one energy, so there is no beam hardening. Scattered photons are ignored.
- Rays are infinitely thin and objects are discs, so each ideal reading is an exact sum of chords.
- Photon numbers are per ray and do not represent a dose to a patient.
- A reading with less than one photon left after electronic noise is treated as one photon.
- Images have 128 × 128 pixels, each 0.16 cm wide.

## References

- A. C. Kak and M. Slaney, *Principles of Computerized Tomographic Imaging*, chapters 3 and 4.
- G. N. Ramachandran and A. V. Lakshminarayanan, "Three-dimensional reconstruction from radiographs and electron
  micrographs", *Proc. Natl. Acad. Sci. USA* 68, 2236 (1971).
- NIST, *Tables of X-Ray Mass Attenuation Coefficients*.
