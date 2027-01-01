/**
 * PIDControllerScreenIcons.ts
 *
 * Programmatic home-screen / navigation-bar icons for each screen, drawn on the
 * standard 548 × 373 canvas: a temperature curve that approaches its target.
 */

import { Shape } from "scenerystack/kite";
import { Line, Node, Path, Rectangle } from "scenerystack/scenery";
import { ScreenIcon } from "scenerystack/sim";
import PIDControllerColors from "../PIDControllerColors.js";

const W = 548;
const H = 373;
const TARGET_Y = 130;
const START_X = 50;
const START_Y = 320;
const END_X = W - 40;
const RISE = START_Y - TARGET_Y;

const colors = PIDControllerColors;

function iconFrom(...children: Node[]): ScreenIcon {
  const background = new Rectangle(0, 0, W, H, { fill: colors.backgroundColorProperty });
  return new ScreenIcon(new Node({ children: [background, ...children], clipArea: Shape.rect(0, 0, W, H) }), {
    maxIconWidthProportion: 1,
    maxIconHeightProportion: 1,
    fill: colors.backgroundColorProperty,
  });
}

function targetLine(): Line {
  return new Line(START_X, TARGET_Y, END_X, TARGET_Y, {
    stroke: colors.targetColorProperty,
    lineWidth: 10,
    lineDash: [26, 18],
  });
}

/** @param progressAt - fraction of the way to the target, for a fraction of the time */
function curve(
  progressAt: (time: number) => number,
  stroke: typeof colors.temperatureColorProperty,
  lineWidth = 16,
): Path {
  const shape = new Shape().moveTo(START_X, START_Y);
  for (let time = 0; time <= 1; time += 0.005) {
    shape.lineTo(START_X + time * (END_X - START_X), START_Y - RISE * progressAt(time));
  }
  return new Path(shape, { stroke, lineWidth, lineCap: "round", lineJoin: "round" });
}

const ringing = (time: number) => 1 - Math.exp(-5 * time) * Math.cos(17 * time);

/** The curve levels off below the target. */
export function createProportionalIcon(): ScreenIcon {
  return iconFrom(
    targetLine(),
    curve((time) => 0.72 * (1 - Math.exp(-6 * time)), colors.temperatureColorProperty),
  );
}

/** A curve that swings about the target, and one that does not. */
export function createIntegralAndDerivativeIcon(): ScreenIcon {
  return iconFrom(
    targetLine(),
    curve(ringing, colors.previousRunColorProperty, 10),
    curve((time) => 1 - Math.exp(-8 * time) * (1 + 8 * time), colors.temperatureColorProperty),
  );
}

/** A jagged reading around the curve. */
export function createStressTestIcon(): ScreenIcon {
  const smooth = (time: number) => 1 - Math.exp(-7 * time) * Math.cos(9 * time);
  return iconFrom(
    targetLine(),
    curve((time) => smooth(time) + 0.16 * Math.sin(230 * time) * Math.cos(97 * time), colors.sensorColorProperty, 7),
    curve(smooth, colors.temperatureColorProperty, 12),
  );
}
