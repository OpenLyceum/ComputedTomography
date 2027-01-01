/**
 * ComputedTomographyScreenIcons.ts
 *
 * Programmatic home-screen / navigation-bar icons for each screen, drawn on the
 * standard 548 × 373 canvas with ComputedTomographyColors.
 */

import { Random } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { Circle, Node, Path, Rectangle } from "scenerystack/scenery";
import { ScreenIcon } from "scenerystack/sim";
import ComputedTomographyColors from "../ComputedTomographyColors.js";

const W = 548;
const H = 373;

function iconFrom(...children: Node[]): ScreenIcon {
  const background = new Rectangle(0, 0, W, H, { fill: ComputedTomographyColors.backgroundColorProperty });
  return new ScreenIcon(new Node({ children: [background, ...children], clipArea: Shape.rect(0, 0, W, H) }), {
    maxIconWidthProportion: 1,
    maxIconHeightProportion: 1,
    fill: ComputedTomographyColors.backgroundColorProperty,
  });
}

export function createAttenuationIcon(): ScreenIcon {
  const layer = (x: number, width: number, fill: typeof ComputedTomographyColors.lungColorProperty) =>
    new Rectangle(x, 55, width, 263, { fill });
  const beam = (x: number, width: number, opacity: number) =>
    new Rectangle(x, 158, width, 57, { fill: ComputedTomographyColors.beamColorProperty, opacity });
  return iconFrom(
    layer(110, 130, ComputedTomographyColors.lungColorProperty),
    layer(240, 110, ComputedTomographyColors.softTissueColorProperty),
    layer(350, 80, ComputedTomographyColors.boneColorProperty),
    beam(0, 110, 1),
    beam(110, 130, 0.85),
    beam(240, 110, 0.6),
    beam(350, 80, 0.35),
    beam(430, 118, 0.2),
  );
}

export function createProjectionsIcon(): ScreenIcon {
  const wave = new Shape().moveTo(300, 250).cubicCurveTo(370, 20, 430, 20, 520, 250);
  const rays = new Shape();
  for (const x of [60, 100, 140, 180, 220]) {
    rays.moveTo(x, 330).lineTo(x, 43);
  }
  return iconFrom(
    new Circle(95, {
      x: 140,
      y: 186,
      fill: ComputedTomographyColors.panelBackgroundColorProperty,
      stroke: ComputedTomographyColors.outlineColorProperty,
      lineWidth: 8,
    }),
    new Path(rays, { stroke: ComputedTomographyColors.beamColorProperty, lineWidth: 6, opacity: 0.6 }),
    new Circle(22, { x: 180, y: 150, fill: ComputedTomographyColors.markerColorProperty }),
    new Rectangle(40, 25, 200, 18, { fill: ComputedTomographyColors.detectorColorProperty }),
    new Rectangle(40, 330, 200, 18, { fill: ComputedTomographyColors.sourceColorProperty }),
    new Rectangle(290, 43, 236, 287, { fill: ComputedTomographyColors.imageDarkColorProperty }),
    new Path(wave, { stroke: ComputedTomographyColors.markerColorProperty, lineWidth: 18 }),
  );
}

export function createReconstructionIcon(): ScreenIcon {
  const streaks = new Shape();
  const viewCount = 8;
  for (let view = 0; view < viewCount; view++) {
    const x = 330 * Math.cos((view * Math.PI) / viewCount);
    const y = 330 * Math.sin((view * Math.PI) / viewCount);
    streaks.moveTo(W / 2 - x, H / 2 - y).lineTo(W / 2 + x, H / 2 + y);
  }
  return iconFrom(
    new Rectangle(0, 0, W, H, { fill: ComputedTomographyColors.imageDarkColorProperty }),
    new Path(streaks, { stroke: ComputedTomographyColors.imageLightColorProperty, lineWidth: 26, opacity: 0.3 }),
    new Circle(52, { x: W / 2, y: H / 2, fill: ComputedTomographyColors.filteredCurveColorProperty }),
  );
}

export function createExposureBudgetIcon(): ScreenIcon {
  const random = new Random({ seed: 0.5 });
  const grains = new Shape();
  const cell = 24;
  for (let x = 0; x < W; x += cell) {
    for (let y = 0; y < H; y += cell) {
      const isInSpot = Math.hypot(x + cell / 2 - 350, y + cell / 2 - 150) < 75;
      if (random.nextDouble() < (isInSpot ? 0.8 : 0.35)) {
        grains.rect(x, y, cell, cell);
      }
    }
  }
  return iconFrom(
    new Rectangle(0, 0, W, H, { fill: ComputedTomographyColors.imageDarkColorProperty }),
    new Path(grains, { fill: ComputedTomographyColors.imageLightColorProperty, opacity: 0.6 }),
    new Circle(95, { x: 350, y: 150, stroke: ComputedTomographyColors.markerColorProperty, lineWidth: 16 }),
  );
}
