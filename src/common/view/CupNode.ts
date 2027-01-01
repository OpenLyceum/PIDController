/**
 * CupNode.ts
 *
 * The cup of water on its plate, at the present moment of the run, with arrows for
 * the heat flow and numbers underneath.
 */

import { DerivedProperty, Multilink, type TReadOnlyProperty } from "scenerystack/axon";
import { clamp } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { StringUtils } from "scenerystack/phetcommon";
import { Color, Node, Path, Rectangle, VBox } from "scenerystack/scenery";
import { ArrowNode } from "scenerystack/scenery-phet";
import { StringManager } from "../../i18n/StringManager.js";
import PIDControllerColors from "../../PIDControllerColors.js";
import { APPARATUS_WIDTH, SAFE_TEMPERATURE_RANGE } from "../../PIDControllerConstants.js";
import type { ControlRun } from "../model/ControlRun.js";
import type { RunPlayer } from "../model/RunPlayer.js";
import { createText } from "./createText.js";
import { formatSigned } from "./formatSigned.js";

const CENTER_X = APPARATUS_WIDTH / 2;
const CUP_WIDTH = 96;
const CUP_TOP = 70;
const CUP_HEIGHT = 110;
const WATER_DEPTH = 88;
const WALL = 5;
const CUP_BOTTOM = CUP_TOP + CUP_HEIGHT;
const LID_WIDTH = CUP_WIDTH + 2 * WALL + 8;
const LID_LEFT = CENTER_X - LID_WIDTH / 2;
const LID_OPEN_ANGLE = -0.6;
const PLATE_WIDTH = 126;
const PLATE_HEIGHT = 20;

/** An arrow this long stands for this much heat flow; longer ones are cut short. */
const ARROW_SCALE = 40 / 100; // pixels per watt
const MAX_ARROW = 44;
const MIN_ARROW = 3;
const ARROW_OPTIONS = { headWidth: 18, headHeight: 12, tailWidth: 8, isHeadDynamic: true, stroke: null };

/** Power at which the plate has its full color (W). */
const FULL_COLOR_POWER = 300;

/** Draws an arrow along y for a heat flow, upward when it is positive. */
function setHeatArrow(arrow: ArrowNode, centerY: number, flow: number): void {
  const length = clamp(flow * ARROW_SCALE, -MAX_ARROW, MAX_ARROW);
  arrow.visible = Math.abs(length) >= MIN_ARROW;
  if (arrow.visible) {
    arrow.setTailAndTip(arrow.tailX, centerY + length / 2, arrow.tailX, centerY - length / 2);
  }
}

/** Lives as long as its screen, so it has no dispose. */
export class CupNode extends Node {
  /** @param isSensorShownProperty - whether the reading can differ from the true temperature */
  public constructor(player: RunPlayer, isSensorShownProperty?: TReadOnlyProperty<boolean>) {
    super();
    const { runProperty, clock } = player;
    const { timeProperty } = clock.timer;
    const strings = StringManager.getInstance().getCommonStrings();
    const colors = PIDControllerColors;

    const water = new Rectangle(CENTER_X - CUP_WIDTH / 2, CUP_BOTTOM - WATER_DEPTH, CUP_WIDTH, WATER_DEPTH);
    const wall = new Path(
      new Shape()
        .moveTo(CENTER_X - (CUP_WIDTH + WALL) / 2, CUP_TOP)
        .lineTo(CENTER_X - (CUP_WIDTH + WALL) / 2, CUP_BOTTOM + WALL / 2)
        .lineTo(CENTER_X + (CUP_WIDTH + WALL) / 2, CUP_BOTTOM + WALL / 2)
        .lineTo(CENTER_X + (CUP_WIDTH + WALL) / 2, CUP_TOP),
      { stroke: colors.graphAxisColorProperty, lineWidth: WALL, lineCap: "round", lineJoin: "round" },
    );
    const lid = new Node({
      x: LID_LEFT,
      y: CUP_TOP - 2,
      children: [new Rectangle(0, -6, LID_WIDTH, 6, { cornerRadius: 3, fill: colors.graphAxisColorProperty })],
    });
    const plate = new Rectangle(CENTER_X - PLATE_WIDTH / 2, CUP_BOTTOM + WALL + 30, PLATE_WIDTH, PLATE_HEIGHT, {
      cornerRadius: 4,
      stroke: colors.graphAxisColorProperty,
    });
    // The gap between plate and cup is drawn wide to make room for the arrow.
    const stand = new Rectangle(CENTER_X - PLATE_WIDTH / 2, CUP_BOTTOM + WALL, PLATE_WIDTH, 30, {
      fill: colors.graphBackgroundColorProperty,
      stroke: colors.graphGridColorProperty,
    });
    const powerArrow = new ArrowNode(CENTER_X, 0, CENTER_X, -10, { ...ARROW_OPTIONS, fill: colors.powerColorProperty });
    const lossArrow = new ArrowNode(CENTER_X, 0, CENTER_X, -10, {
      ...ARROW_OPTIONS,
      fill: colors.heatLossColorProperty,
    });

    Multilink.multilink(
      [
        runProperty,
        timeProperty,
        colors.coldWaterColorProperty,
        colors.hotWaterColorProperty,
        colors.idlePlateColorProperty,
        colors.heatingPlateColorProperty,
        colors.coolingPlateColorProperty,
      ],
      (run, time, cold, hot, idle, heating, cooling) => {
        const i = run.indexAt(time);
        // The controller is off until the run starts.
        const power = time > 0 ? (run.powers[i] ?? 0) : 0;
        const warmth = clamp((run.temperatures[i] ?? 0) / SAFE_TEMPERATURE_RANGE.max, 0, 1);
        water.fill = Color.interpolateRGBA(cold, hot, warmth);
        const glow = clamp(Math.abs(power) / FULL_COLOR_POWER, 0, 1);
        plate.fill = Color.interpolateRGBA(idle, power >= 0 ? heating : cooling, glow);
        lid.rotation = run.settings.disturbance === "lid" && run.isDisturbedAt(time) ? LID_OPEN_ANGLE : 0;
        setHeatArrow(powerArrow, CUP_BOTTOM + WALL + 8, power);
        setHeatArrow(lossArrow, CUP_TOP - 8, run.heatLosses[i] ?? 0);
      },
    );

    const createReadout = (
      pattern: TReadOnlyProperty<string>,
      color: TReadOnlyProperty<Color>,
      getValue: (run: ControlRun, index: number) => number,
      decimalPlaces: number,
      visibleProperty?: TReadOnlyProperty<boolean>,
    ) =>
      createText(
        new DerivedProperty([pattern, runProperty, timeProperty], (text, run, time) =>
          StringUtils.fillIn(text, { value: formatSigned(getValue(run, run.indexAt(time)), decimalPlaces) }),
        ),
        APPARATUS_WIDTH,
        { fill: color, ...(visibleProperty ? { visibleProperty } : {}) },
      );
    const readouts = new VBox({
      align: "left",
      spacing: 6,
      left: 0,
      top: CUP_BOTTOM + 78,
      children: [
        createReadout(strings.targetPatternStringProperty, colors.targetColorProperty, (run) => run.settings.target, 0),
        createReadout(
          strings.waterPatternStringProperty,
          colors.temperatureColorProperty,
          (run, i) => run.temperatures[i] ?? 0,
          1,
        ),
        ...(isSensorShownProperty
          ? [
              createReadout(
                strings.sensorPatternStringProperty,
                colors.sensorColorProperty,
                (run, i) => run.readings[i] ?? 0,
                1,
                isSensorShownProperty,
              ),
            ]
          : []),
        createReadout(
          strings.powerPatternStringProperty,
          colors.powerColorProperty,
          (run, i) => (timeProperty.value > 0 ? (run.powers[i] ?? 0) : 0),
          0,
        ),
        createReadout(
          strings.heatLossPatternStringProperty,
          colors.heatLossColorProperty,
          (run, i) => run.heatLosses[i] ?? 0,
          0,
        ),
      ],
    });
    this.children = [stand, plate, water, wall, lossArrow, lid, powerArrow, readouts];
  }
}
