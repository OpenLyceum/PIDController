/**
 * RunGraphNode.ts
 *
 * A graph of the present run against time. The curves are drawn once per run and
 * uncovered as time passes, so that they give nothing away beforehand.
 */

import { Multilink, type TReadOnlyProperty } from "scenerystack/axon";
import type { Range } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { Circle, type Color, HBox, Line, Node, Path, Rectangle, Text } from "scenerystack/scenery";
import { StringManager } from "../../i18n/StringManager.js";
import PIDControllerColors from "../../PIDControllerColors.js";
import {
  CONTROL_INTERVAL,
  DISTURBANCE_TIME,
  FONTS,
  GRAPH_WIDTH,
  RUN_DURATION,
  TITLE_HEIGHT,
} from "../../PIDControllerConstants.js";
import type { ControlRun } from "../model/ControlRun.js";
import type { RunPlayer } from "../model/RunPlayer.js";
import { createText } from "./createText.js";
import { formatSigned } from "./formatSigned.js";

const LEFT_MARGIN = 36;
const CHART_WIDTH = GRAPH_WIDTH - LEFT_MARGIN;
const TIME_TICK = 30;
/** Room for the line width of a curve that runs along the edge of the chart. */
const EDGE = 2;

const TICK_LABEL_OPTIONS = { font: FONTS.SMALL, fill: PIDControllerColors.textColorProperty };

type GraphSeries = {
  readonly name: TReadOnlyProperty<string>;
  readonly color: TReadOnlyProperty<Color>;
  readonly lineWidth?: number;
  readonly lineDash?: number[];
  readonly getValues: (run: ControlRun) => readonly number[];
  readonly visibleProperty?: TReadOnlyProperty<boolean>;
};

/** A level line across the graph, or a band around it. */
type GraphLevel = {
  /** In the legend; leave out when the graph makes it plain. */
  readonly name?: TReadOnlyProperty<string>;
  readonly color: TReadOnlyProperty<Color>;
  readonly getValue: (run: ControlRun) => number;
  /** Distance from the line to each edge of the band. */
  readonly tolerance?: number;
  readonly visibleProperty?: TReadOnlyProperty<boolean>;
};

export type RunGraphSpec = {
  readonly title: TReadOnlyProperty<string>;
  readonly height: number;
  /** Curves are cut off where they leave this range. */
  readonly range: Range;
  readonly tick: number;
  /** Later ones are drawn on top. */
  readonly series: readonly GraphSeries[];
  readonly levels?: readonly GraphLevel[];
  /** Draws the previous run with a dashed line. */
  readonly getPreviousValues?: (run: ControlRun) => readonly number[];
  readonly hasTimeLabels: boolean;
};

const viewX = (time: number) => (time * CHART_WIDTH) / RUN_DURATION;

/** Lives as long as its screen, so it has no dispose. */
export class RunGraphNode extends Node {
  public constructor(spec: RunGraphSpec, player: RunPlayer) {
    super();
    const { height, range, tick, series, levels = [] } = spec;
    const { runProperty, previousRunProperty, showPreviousProperty, clock } = player;
    const { timeProperty } = clock.timer;
    const strings = StringManager.getInstance().getCommonStrings();
    const viewY = (value: number) => ((range.max - value) / range.getLength()) * height;
    const shapeOf = (values: readonly number[]) => {
      const shape = new Shape();
      values.forEach((value, i) => {
        shape.lineTo(viewX(i * CONTROL_INTERVAL), viewY(value));
      });
      return shape;
    };

    const grid = new Shape();
    const labels: Node[] = [];
    for (let value = range.min; value <= range.max; value += tick) {
      const y = viewY(value);
      grid.moveTo(0, y).lineTo(CHART_WIDTH, y);
      labels.push(new Text(formatSigned(value, 0), { ...TICK_LABEL_OPTIONS, right: -5, centerY: y }));
    }
    for (let time = 0; time <= RUN_DURATION; time += TIME_TICK) {
      grid.moveTo(viewX(time), 0).lineTo(viewX(time), height);
      if (spec.hasTimeLabels) {
        labels.push(new Text(`${time}`, { ...TICK_LABEL_OPTIONS, centerX: viewX(time), top: height + 5 }));
      }
    }

    const levelNodes = levels.map(({ color, getValue, tolerance = 0, visibleProperty }) => {
      const line = new Line(0, 0, CHART_WIDTH, 0, { stroke: color, lineWidth: 1.5, lineDash: [7, 5] });
      const bandHeight = (2 * tolerance * height) / range.getLength();
      const band = new Rectangle(0, -bandHeight / 2, CHART_WIDTH, bandHeight, { fill: color, opacity: 0.3 });
      const node = new Node({
        children: tolerance > 0 ? [band, line] : [line],
        ...(visibleProperty ? { visibleProperty } : {}),
      });
      runProperty.link((run) => {
        node.y = viewY(getValue(run));
      });
      return node;
    });

    const curves = series.map(({ color, lineWidth = 2.5, lineDash = [], getValues, visibleProperty }) => {
      const curve = new Path(null, {
        stroke: color,
        lineWidth,
        lineDash,
        lineJoin: "round",
        // Bounds of a thousand stroked segments are slow to find, and nothing here needs them.
        boundsMethod: "safePadding",
        ...(visibleProperty ? { visibleProperty } : {}),
      });
      runProperty.link((run) => {
        curve.shape = shapeOf(getValues(run));
      });
      return curve;
    });
    const uncovered = new Node({ children: curves });
    timeProperty.link((time) => {
      uncovered.visible = time > 0;
      uncovered.clipArea = Shape.rect(0, -EDGE, viewX(time) + EDGE / 2, height + 2 * EDGE);
    });

    const chartChildren: Node[] = [
      new Rectangle(0, 0, CHART_WIDTH, height, { fill: PIDControllerColors.graphBackgroundColorProperty }),
      new Path(grid, { stroke: PIDControllerColors.graphGridColorProperty }),
      ...labels,
      new Line(0, viewY(0), CHART_WIDTH, viewY(0), { stroke: PIDControllerColors.graphAxisColorProperty }),
      ...levelNodes,
    ];

    const { getPreviousValues } = spec;
    if (getPreviousValues) {
      const previousCurve = new Path(null, {
        stroke: PIDControllerColors.previousRunColorProperty,
        lineWidth: 2,
        lineDash: [5, 4],
        boundsMethod: "safePadding",
        visibleProperty: showPreviousProperty,
        clipArea: Shape.rect(0, -EDGE, CHART_WIDTH, height + 2 * EDGE),
      });
      previousRunProperty.link((run) => {
        previousCurve.shape = run ? shapeOf(getPreviousValues(run)) : null;
      });
      chartChildren.push(previousCurve);
    }
    chartChildren.push(createDisturbanceMark(runProperty, height, spec.hasTimeLabels), uncovered);

    // A dot at the present end of the most important curve, which is the last one.
    const leading = series.at(-1);
    if (leading) {
      const dot = new Circle(4.5, { fill: leading.color });
      Multilink.multilink([runProperty, timeProperty], (run, time) => {
        const value = leading.getValues(run)[run.indexAt(time)] ?? 0;
        dot.setTranslation(viewX(time), viewY(value));
        dot.visible = range.contains(value);
      });
      chartChildren.push(dot);
    }

    const legendEntry = (name: TReadOnlyProperty<string>, color: TReadOnlyProperty<Color>, lineDash: number[]) =>
      new HBox({
        spacing: 5,
        children: [new Line(0, 0, 18, 0, { stroke: color, lineWidth: 2.5, lineDash }), createText(name, 105)],
      });
    const legend = new HBox({
      spacing: 14,
      maxWidth: GRAPH_WIDTH * 0.72,
      children: [
        ...[...series].reverse().map(({ name, color, lineDash = [], visibleProperty }) => {
          const entry = legendEntry(name, color, lineDash);
          return visibleProperty ? new Node({ children: [entry], visibleProperty }) : entry;
        }),
        ...levels.flatMap(({ name, color, visibleProperty }) =>
          name
            ? [
                new Node({
                  children: [legendEntry(name, color, [7, 5])],
                  ...(visibleProperty ? { visibleProperty } : {}),
                }),
              ]
            : [],
        ),
      ],
    });
    legend.localBoundsProperty.link(() => {
      legend.right = GRAPH_WIDTH;
      legend.top = 0;
    });

    this.children = [
      createText(spec.title, GRAPH_WIDTH * 0.26, { font: FONTS.TITLE, left: 0, top: 0 }),
      legend,
      new Node({ x: LEFT_MARGIN, y: TITLE_HEIGHT, children: chartChildren }),
    ];
    if (spec.hasTimeLabels) {
      const timeLabel = createText(strings.timeStringProperty, 120, { font: FONTS.SMALL });
      timeLabel.localBoundsProperty.link(() => {
        timeLabel.centerX = LEFT_MARGIN + CHART_WIDTH / 2;
        timeLabel.top = TITLE_HEIGHT + height + 19;
      });
      this.addChild(timeLabel);
    }
  }
}

/** A line at the moment of the disturbance, with its name unless the graph below carries it. */
function createDisturbanceMark(runProperty: TReadOnlyProperty<ControlRun>, height: number, isNameless: boolean): Node {
  const strings = StringManager.getInstance().getCommonStrings();
  const names = {
    lid: createText(strings.lidOpensStringProperty, 150, { font: FONTS.SMALL, left: 5, bottom: height - 5 }),
    coldWater: createText(strings.coldWaterArrivesStringProperty, 150, {
      font: FONTS.SMALL,
      left: 5,
      bottom: height - 5,
    }),
  };
  const mark = new Node({
    x: viewX(DISTURBANCE_TIME),
    children: [
      new Line(0, 0, 0, height, { stroke: PIDControllerColors.graphAxisColorProperty, lineWidth: 1.5 }),
      ...(isNameless ? [] : [names.lid, names.coldWater]),
    ],
  });
  runProperty.link(({ settings: { disturbance } }) => {
    mark.visible = disturbance !== "none";
    names.lid.visible = disturbance === "lid";
    names.coldWater.visible = disturbance === "coldWater";
  });
  return mark;
}
