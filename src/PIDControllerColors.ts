/**
 * PIDControllerColors.ts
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
 * Import PIDControllerColors and pass properties directly to Node's fillProperty or
 * strokeProperty options:
 *
 *   import PIDControllerColors from "../../PIDControllerColors.js";
 *
 *   new Rectangle( 0, 0, 100, 50, {
 *     fillProperty: PIDControllerColors.backgroundColorProperty,
 *   });
 *
 * ── How to add a color ────────────────────────────────────────────────────────
 * Add a new ProfileColorProperty entry to the PIDControllerColors object below.
 * Always provide both "default" and "projector" values.
 */
import { ProfileColorProperty } from "scenerystack/scenery";
import PIDControllerNamespace from "./PIDControllerNamespace.js";

const PIDControllerColors = {
  /**
   * Background color for the simulation screen.
   * Deep navy in default mode; white in projector mode.
   */
  backgroundColorProperty: new ProfileColorProperty(PIDControllerNamespace, "background", {
    default: "#1a1a2e",
    projector: "#ffffff",
  }),

  /**
   * Primary accent color for highlights, selected items, and key UI elements.
   * Sky blue in default mode; dark navy in projector mode.
   */
  accentColorProperty: new ProfileColorProperty(PIDControllerNamespace, "accent", {
    default: "#4fc3f7",
    projector: "#1a1a2e",
  }),

  /**
   * Background fill for control panels and dialogs.
   * Deep blue in default mode; light gray in projector mode.
   */
  panelBackgroundColorProperty: new ProfileColorProperty(PIDControllerNamespace, "panelBackground", {
    default: "#16213e",
    projector: "#f5f5f5",
  }),

  /**
   * Border/stroke color for control panels and dialogs.
   * Teal-navy in default mode; medium gray in projector mode.
   */
  panelBorderColorProperty: new ProfileColorProperty(PIDControllerNamespace, "panelBorder", {
    default: "#0f3460",
    projector: "#999999",
  }),

  /**
   * Text color for labels, readouts, and general UI text.
   * Near-white in default mode; near-black in projector mode.
   */
  textColorProperty: new ProfileColorProperty(PIDControllerNamespace, "text", {
    default: "#e0e0e0",
    projector: "#1a1a1a",
  }),

  // ── Play area ─────────────────────────────────────────────────────────────────

  /** Background of a graph. */
  graphBackgroundColorProperty: new ProfileColorProperty(PIDControllerNamespace, "graphBackground", {
    default: "#0d1526",
    projector: "#fafafa",
  }),

  /** Grid lines of a graph. */
  graphGridColorProperty: new ProfileColorProperty(PIDControllerNamespace, "graphGrid", {
    default: "#2c3a57",
    projector: "#dddddd",
  }),

  /** Zero line of a graph, and the cup. */
  graphAxisColorProperty: new ProfileColorProperty(PIDControllerNamespace, "graphAxis", {
    default: "#8a97b1",
    projector: "#555555",
  }),

  /** Temperature of the water. */
  temperatureColorProperty: new ProfileColorProperty(PIDControllerNamespace, "temperature", {
    default: "#ffb74d",
    projector: "#a84300",
  }),

  /** Target temperature. */
  targetColorProperty: new ProfileColorProperty(PIDControllerNamespace, "target", {
    default: "#aed581",
    projector: "#33691e",
  }),

  /** Temperature in the previous run. */
  previousRunColorProperty: new ProfileColorProperty(PIDControllerNamespace, "previousRun", {
    default: "#8d99b3",
    projector: "#757575",
  }),

  /** Reading of the sensor. */
  sensorColorProperty: new ProfileColorProperty(PIDControllerNamespace, "sensor", {
    default: "#ce93d8",
    projector: "#6a1b9a",
  }),

  /** Power of the plate. */
  powerColorProperty: new ProfileColorProperty(PIDControllerNamespace, "power", {
    default: "#ffffff",
    projector: "#1a1a1a",
  }),

  /** Power that the controller asks for. */
  requestColorProperty: new ProfileColorProperty(PIDControllerNamespace, "request", {
    default: "#f48fb1",
    projector: "#ad1457",
  }),

  /** Heat lost to the room. */
  heatLossColorProperty: new ProfileColorProperty(PIDControllerNamespace, "heatLoss", {
    default: "#4dd0e1",
    projector: "#00707c",
  }),

  /** Proportional part of the power. */
  proportionalTermColorProperty: new ProfileColorProperty(PIDControllerNamespace, "proportionalTerm", {
    default: "#4dd0e1",
    projector: "#00707c",
  }),

  /** Integral part of the power. */
  integralTermColorProperty: new ProfileColorProperty(PIDControllerNamespace, "integralTerm", {
    default: "#f48fb1",
    projector: "#ad1457",
  }),

  /** Derivative part of the power. */
  derivativeTermColorProperty: new ProfileColorProperty(PIDControllerNamespace, "derivativeTerm", {
    default: "#fff176",
    projector: "#7a6200",
  }),

  /** Power limit of the plate. */
  limitColorProperty: new ProfileColorProperty(PIDControllerNamespace, "limit", {
    default: "#ef5350",
    projector: "#c62828",
  }),

  /** Water at the cold end of the scale. */
  coldWaterColorProperty: new ProfileColorProperty(PIDControllerNamespace, "coldWater", {
    default: "#4f8fd6",
    projector: "#5b9be0",
  }),

  /** Water at the hot end of the scale. */
  hotWaterColorProperty: new ProfileColorProperty(PIDControllerNamespace, "hotWater", {
    default: "#e5603f",
    projector: "#ea6a48",
  }),

  /** The plate without power. */
  idlePlateColorProperty: new ProfileColorProperty(PIDControllerNamespace, "idlePlate", {
    default: "#55617a",
    projector: "#9aa3b5",
  }),

  /** The plate at high heating power. */
  heatingPlateColorProperty: new ProfileColorProperty(PIDControllerNamespace, "heatingPlate", {
    default: "#ff5a36",
    projector: "#e03c17",
  }),

  /** The plate at high cooling power. */
  coolingPlateColorProperty: new ProfileColorProperty(PIDControllerNamespace, "coolingPlate", {
    default: "#4aa3ff",
    projector: "#1f7fe0",
  }),

  /** Text about something that went right. */
  successColorProperty: new ProfileColorProperty(PIDControllerNamespace, "success", {
    default: "#aed581",
    projector: "#33691e",
  }),

  /** Text about something to reconsider. */
  warningColorProperty: new ProfileColorProperty(PIDControllerNamespace, "warning", {
    default: "#ffb74d",
    projector: "#bf360c",
  }),

  // ── Light control surfaces ───────────────────────────────────────────────────
  // White chrome (combo boxes, flat push buttons, editable input fields) stays light
  // in both profiles; its text stays dark. Same values in default and projector mode,
  // but defined here so every color lives in one themeable place.

  /** Fill of light control surfaces: combo-box button/list, editable input fields. */
  controlSurfaceColorProperty: new ProfileColorProperty(PIDControllerNamespace, "controlSurface", {
    default: "#ffffff",
    projector: "#ffffff",
  }),

  /** Fill of a disabled control surface (grayed-out editable input field). */
  controlSurfaceDisabledColorProperty: new ProfileColorProperty(PIDControllerNamespace, "controlSurfaceDisabled", {
    default: "#cccccc",
    projector: "#cccccc",
  }),

  /** Text on light control surfaces: combo items, flat-button labels, field values, preferences. */
  controlSurfaceTextColorProperty: new ProfileColorProperty(PIDControllerNamespace, "controlSurfaceText", {
    default: "#1a1a1a",
    projector: "#1a1a1a",
  }),
};

export default PIDControllerColors;
