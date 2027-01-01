/**
 * ComputedTomographyConstants.ts
 *
 * Every named numeric constant shared across the simulation. Layout values are
 * in screen pixels; model values carry their units in the comments.
 */

import { Range } from "scenerystack/dot";
import { PhetFont } from "scenerystack/scenery-phet";
import ComputedTomographyNamespace from "./ComputedTomographyNamespace.js";

// ── Layout / chrome (screen pixels) ───────────────────────────────────────────

/** Margin between the screen edge and edge-anchored controls (e.g. Reset All). */
export const SCREEN_VIEW_MARGIN = 20;

/** Corner radius shared by control panels and dialogs. */
export const PANEL_CORNER_RADIUS = 6;

/** Width of the control panel on the right of every screen. */
export const CONTROL_PANEL_WIDTH = 236;

/** Width left of the control panel. */
export const PLAY_AREA_WIDTH = 728;

/** Vertical spacing between rows of a control panel. */
export const CONTROL_SPACING = 7;

/** Space above a view for its title. */
export const TITLE_HEIGHT = 22;

export const FONTS = {
  TITLE: new PhetFont({ size: 14, weight: "bold" }),
  LABEL: new PhetFont(13),
  SMALL: new PhetFont(11),
} as const;

// ── Marker ───────────────────────────────────────────────────────────────────

/** The marker stays on this grid (cm). */
export const MARKER_GRID = 0.25;
/** Arrow-key step of the marker (cm); Shift moves by one grid step. */
export const MARKER_KEYBOARD_STEP = 0.5;
/** Farthest the marker goes from the center (cm). */
export const MARKER_REACH = 7.5;

/** Hidden objects with the same number are always the same. */
export const CASE_RANGE = new Range(1, 40);

// ── Attenuation ──────────────────────────────────────────────────────────────

/** Attenuation coefficients near 70 keV, rounded (cm⁻¹). */
export const LUNG_ATTENUATION = 0.05;
export const SOFT_TISSUE_ATTENUATION = 0.2;
export const BONE_ATTENUATION = 0.5;
/** Layer thicknesses (cm). */
export const LUNG_THICKNESS_RANGE = new Range(0, 8);
export const LUNG_THICKNESS_DEFAULT = 6;
export const SOFT_TISSUE_THICKNESS_RANGE = new Range(0, 8);
export const SOFT_TISSUE_THICKNESS_DEFAULT = 5;
export const BONE_THICKNESS_RANGE = new Range(0, 4);
export const BONE_THICKNESS_DEFAULT = 1;

// ── Projections ──────────────────────────────────────────────────────────────

/** Turn between neighboring views (degrees). */
export const ANGLE_STEP = 3;
/** View angles. At 180° the same rays are measured again, from the other end. */
export const ANGLE_RANGE = new Range(0, 177);
/** The marker counts as on the rod within this distance (cm). */
export const ROD_TOLERANCE = 0.5;

// ── Reconstruction ───────────────────────────────────────────────────────────

export const VIEW_COUNT_RANGE = new Range(4, 180);
export const VIEW_COUNT_DEFAULT = 12;
/** Range of angles the views are spread over (degrees). */
export const COVERAGE_RANGE = new Range(30, 180);
export const COVERAGE_DEFAULT = 180;
/** Height of the line along which images are compared (cm). */
export const LINE_HEIGHT_RANGE = new Range(-8, 8);
export const LINE_HEIGHT_DEFAULT = 2;
/** Attenuation drawn white in the images (cm⁻¹). */
export const IMAGE_WHITE_LEVEL = 0.6;

// ── Exposure Budget ──────────────────────────────────────────────────────────

/** Photons available to each detector element, over all views together. */
export const BUDGETS = { low: 300_000, medium: 1_000_000, high: 3_000_000 } as const;
export const SPLIT_RANGE = new Range(6, 180);
export const SPLIT_DEFAULT = 12;
/** Standard deviation the electronics add to each reading (photons). */
export const ELECTRONIC_NOISE = 40;
/** Extra attenuation of the hidden spot over soft tissue (cm⁻¹), and its radius (cm). */
export const SPOT_CONTRAST = 0.03;
export const SPOT_RADIUS = 1.2;
/** The marker counts as on the spot within this distance (cm). */
export const SPOT_TOLERANCE = 1;
/** Radius of the circle in which the marker averages the image (cm). */
export const PROBE_RADIUS = 1;
/** Scans kept in the log. */
export const SCAN_LOG_CAPACITY = 6;

ComputedTomographyNamespace.register("ComputedTomographyConstants", {
  SCREEN_VIEW_MARGIN,
  PANEL_CORNER_RADIUS,
  CONTROL_PANEL_WIDTH,
});
