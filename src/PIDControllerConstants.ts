/**
 * PIDControllerConstants.ts
 *
 * Every named numeric constant shared across the simulation. Layout values are
 * in screen pixels; model values carry their units in the comments.
 */

import { Range } from "scenerystack/dot";
import { PhetFont } from "scenerystack/scenery-phet";
import PIDControllerNamespace from "./PIDControllerNamespace.js";

// ── Layout / chrome (screen pixels) ───────────────────────────────────────────

/** Margin between the screen edge and edge-anchored controls (e.g. Reset All). */
export const SCREEN_VIEW_MARGIN = 20;

/** Corner radius shared by control panels and dialogs. */
export const PANEL_CORNER_RADIUS = 6;

/** Width of the control panel on the right of every screen. */
export const CONTROL_PANEL_WIDTH = 236;

/** Width of the drawing of the cup, left of the graphs. */
export const APPARATUS_WIDTH = 150;

/** Width of a graph, with the numbers on its value axis. */
export const GRAPH_WIDTH = 564;

/** Height of a line of title text above a graph. */
export const TITLE_HEIGHT = 22;

/** Vertical spacing between rows of a control panel. */
export const CONTROL_SPACING = 7;

export const FONTS = {
  TITLE: new PhetFont({ size: 14, weight: "bold" }),
  LABEL: new PhetFont(13),
  SMALL: new PhetFont(11),
} as const;

// ── Time ─────────────────────────────────────────────────────────────────────

/** Simulated seconds per real second. */
export const SLOW_TIME_FACTOR = 5;
export const NORMAL_TIME_FACTOR = 20;
export const FAST_TIME_FACTOR = 60;

/** Time covered by one press of a step button (s). */
export const STEP_BUTTON_TIME = 5;

/** Length of a run (s). */
export const RUN_DURATION = 240;

/** When the lid opens or the cold water arrives (s). */
export const DISTURBANCE_TIME = 120;

/** Time between two decisions of the controller, and between stored samples (s). */
export const CONTROL_INTERVAL = 0.25;

// ── Cup, water and plate ─────────────────────────────────────────────────────

/** Temperature of the room, and of everything at the start (°C). */
export const ROOM_TEMPERATURE = 20;

/** Heat capacity of the water and the cup: about 48 mL of water (J/°C). */
export const WATER_HEAT_CAPACITY = 200;

/** Heat capacity of the plate (J/°C). */
export const PLATE_HEAT_CAPACITY = 50;

/** Heat flow from the plate to the water (W per °C of difference). */
export const PLATE_CONDUCTANCE = 5;

/** Heat flow from the water to the room (W per °C of difference). */
export const HEAT_LOSS_RANGE = new Range(0.5, 4);
export const HEAT_LOSS_DEFAULT = 2;

/** Opening the lid multiplies the heat loss by this. */
export const OPEN_LID_FACTOR = 2;

/** Drop in temperature when cold water replaces some of the warm water (°C). */
export const COLD_WATER_DROP = 10;

/** A safety switch ends the run outside this range (°C). It is also the range of the graph. */
export const SAFE_TEMPERATURE_RANGE = new Range(0, 80);

/** Target temperature (°C). */
export const TARGET_RANGE = new Range(10, 60);
export const TARGET_DEFAULT = 60;

// ── Controller ───────────────────────────────────────────────────────────────

/** Proportional gain (W/°C). */
export const PROPORTIONAL_GAIN_RANGE = new Range(5, 60);
/** Integral gain (W/°C per second). */
export const INTEGRAL_GAIN_RANGE = new Range(0, 3);
/** Derivative gain (W per °C/s). */
export const DERIVATIVE_GAIN_RANGE = new Range(0, 400);

export const PROPORTIONAL_SCREEN_GAIN_DEFAULT = 15;
export const INTEGRAL_SCREEN_GAIN_DEFAULT = 40;

// ── Stresses ─────────────────────────────────────────────────────────────────

/** Standard deviation of the sensor's random error (°C). */
export const SENSOR_NOISE = 0.1;
/** The same seed every time, so that a whole class sees the same readings. */
export const NOISE_SEED = 20;
/** The sensor reports the temperature of this long ago (s). */
export const SENSOR_DELAY = 2;
/** The plate heats or cools no faster than this (W). */
export const POWER_LIMIT = 400;

// ── Judging a run ────────────────────────────────────────────────────────────

/** The temperature has settled once it stays this close to its final value (°C). */
export const SETTLING_BAND = 0.5;
/** The final value is the average over this long (s). */
export const FINAL_AVERAGE_TIME = 10;
/** It has to have settled this long before the run or its first half ends (s). */
export const SETTLED_MARGIN = 20;

/** Goals of the stress test. */
export const TOLERANCE = 1; // °C from the target
export const TOLERANCE_TIME = 60; // s at the end of the run
export const OVERSHOOT_GOAL = 3; // °C
export const LIMIT_TIME_GOAL = 45; // s in all with the plate at its power limit

PIDControllerNamespace.register("PIDControllerConstants", {
  SCREEN_VIEW_MARGIN,
  PANEL_CORNER_RADIUS,
  CONTROL_PANEL_WIDTH,
});
