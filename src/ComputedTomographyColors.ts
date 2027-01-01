/**
 * ComputedTomographyColors.ts
 *
 * Defines all dynamic colors for the simulation using ProfileColorProperty.
 *
 * Each color has two profiles:
 *   - "default"   — used in standard (dark) mode
 *   - "projector" — used when the user enables Projector Mode in Preferences
 *
 * SceneryStack switches profiles automatically; no manual toggling is needed.
 *
 * ── Usage ─────────────────────────────────────────────────────────────────────
 * Import ComputedTomographyColors and pass properties directly to Node's fillProperty or
 * strokeProperty options:
 *
 *   import ComputedTomographyColors from "../../ComputedTomographyColors.js";
 *
 *   new Rectangle( 0, 0, 100, 50, {
 *     fillProperty: ComputedTomographyColors.backgroundColorProperty,
 *   });
 *
 * ── How to add a color ────────────────────────────────────────────────────────
 * Add a new ProfileColorProperty entry to the ComputedTomographyColors object below.
 * Always provide both "default" and "projector" values.
 */
import { ProfileColorProperty } from "scenerystack/scenery";
import ComputedTomographyNamespace from "./ComputedTomographyNamespace.js";

const ComputedTomographyColors = {
  /**
   * Background color for the simulation screen.
   * Deep navy in default mode; white in projector mode.
   */
  backgroundColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "background", {
    default: "#1a1a2e",
    projector: "#ffffff",
  }),

  /**
   * Primary accent color for highlights, selected items, and key UI elements.
   * Sky blue in default mode; dark navy in projector mode.
   */
  accentColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "accent", {
    default: "#4fc3f7",
    projector: "#1a1a2e",
  }),

  /**
   * Background fill for control panels and dialogs.
   * Deep blue in default mode; light gray in projector mode.
   */
  panelBackgroundColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "panelBackground", {
    default: "#16213e",
    projector: "#f5f5f5",
  }),

  /**
   * Border/stroke color for control panels and dialogs.
   * Teal-navy in default mode; medium gray in projector mode.
   */
  panelBorderColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "panelBorder", {
    default: "#0f3460",
    projector: "#999999",
  }),

  /**
   * Text color for labels, readouts, and general UI text.
   * Near-white in default mode; near-black in projector mode.
   */
  textColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "text", {
    default: "#e0e0e0",
    projector: "#1a1a1a",
  }),

  // ── Play area ─────────────────────────────────────────────────────────────────

  /** Background of a view or graph. */
  windowBackgroundColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "windowBackground", {
    default: "#0d1526",
    projector: "#fafafa",
  }),

  /** Grid lines of a graph. */
  graphGridColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "graphGrid", {
    default: "#2c3a57",
    projector: "#dddddd",
  }),

  /** Frame and axis lines of a graph. */
  graphAxisColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "graphAxis", {
    default: "#8a97b1",
    projector: "#555555",
  }),

  /** X-rays, and quantities read from the detector. */
  beamColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "beam", {
    default: "#ffd54f",
    projector: "#b26a00",
  }),

  /** X-ray tube. */
  sourceColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "source", {
    default: "#b0bec5",
    projector: "#546e7a",
  }),

  /** Detector. */
  detectorColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "detector", {
    default: "#80cbc4",
    projector: "#00695c",
  }),

  /** Lung tissue. */
  lungColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "lung", {
    default: "#9a5f74",
    projector: "#f4b6c8",
  }),

  /** Soft tissue. */
  softTissueColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "softTissue", {
    default: "#a8553f",
    projector: "#ef9a86",
  }),

  /** Bone. */
  boneColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "bone", {
    default: "#cfc6a8",
    projector: "#d6cba0",
  }),

  /** Outline of a hidden object. */
  outlineColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "outline", {
    default: "#cfd8dc",
    projector: "#455a64",
  }),

  /** The marker the student moves, and its trace. */
  markerColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "marker", {
    default: "#4dd0e1",
    projector: "#00838f",
  }),

  /** Edge behind the marker, so that it shows on any gray. */
  markerHaloColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "markerHalo", {
    default: "#10101c",
    projector: "#ffffff",
  }),

  /** The object itself, in a comparison with its images. */
  objectCurveColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "objectCurve", {
    default: "#e0e0e0",
    projector: "#37474f",
  }),

  /** Ordinary backprojection. */
  ordinaryCurveColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "ordinaryCurve", {
    default: "#ff8a65",
    projector: "#bf360c",
  }),

  /** Filtered backprojection. */
  filteredCurveColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "filteredCurve", {
    default: "#4fc3f7",
    projector: "#01579b",
  }),

  /** Least attenuation in an image. Scans are read on a dark background in both profiles. */
  imageDarkColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "imageDark", {
    default: "#000000",
    projector: "#000000",
  }),

  /** Most attenuation in an image. */
  imageLightColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "imageLight", {
    default: "#ffffff",
    projector: "#ffffff",
  }),

  /** Status text for a correct answer. */
  successColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "success", {
    default: "#aed581",
    projector: "#33691e",
  }),

  /** Status text for an answer to reconsider. */
  warningColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "warning", {
    default: "#ffb74d",
    projector: "#bf360c",
  }),

  // ── Light control surfaces ───────────────────────────────────────────────────
  // White chrome (combo boxes, flat push buttons, editable input fields) stays light
  // in both profiles; its text stays dark. Same values in default and projector mode,
  // but defined here so every color lives in one themeable place.

  /** Fill of light control surfaces: combo-box button/list, editable input fields. */
  controlSurfaceColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "controlSurface", {
    default: "#ffffff",
    projector: "#ffffff",
  }),

  /** Fill of a disabled control surface (grayed-out editable input field). */
  controlSurfaceDisabledColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "controlSurfaceDisabled", {
    default: "#cccccc",
    projector: "#cccccc",
  }),

  /** Text on light control surfaces: combo items, flat-button labels, field values, preferences. */
  controlSurfaceTextColorProperty: new ProfileColorProperty(ComputedTomographyNamespace, "controlSurfaceText", {
    default: "#1a1a1a",
    projector: "#1a1a1a",
  }),
};

export default ComputedTomographyColors;
