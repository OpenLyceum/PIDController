/**
 * ResultsTableNode.ts
 *
 * Measurements of the present run, once it is over, beside those of the previous run.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { Line, Node } from "scenerystack/scenery";
import { StringManager } from "../../i18n/StringManager.js";
import PIDControllerColors from "../../PIDControllerColors.js";
import { APPARATUS_WIDTH, FONTS, GRAPH_WIDTH } from "../../PIDControllerConstants.js";
import type { ControlRun } from "../model/ControlRun.js";
import type { RunPlayer } from "../model/RunPlayer.js";
import { createText } from "./createText.js";

const WIDTH = APPARATUS_WIDTH + 14 + GRAPH_WIDTH;
const LABEL_WIDTH = 150;
const ROW_HEIGHT = 20;
const NOT_YET = "\u2013";

export type ResultColumn = {
  readonly title: TReadOnlyProperty<string>;
  readonly textOf: (run: ControlRun) => string;
  /** Strings that textOf reads. */
  readonly dependencies: readonly TReadOnlyProperty<string>[];
  readonly goal?: {
    readonly text: TReadOnlyProperty<string>;
    readonly isMet: (run: ControlRun) => boolean;
  };
};

/** Lives as long as its screen, so it has no dispose. */
export class ResultsTableNode extends Node {
  public constructor(columns: readonly ResultColumn[], player: RunPlayer) {
    super();
    const strings = StringManager.getInstance().getCommonStrings();
    const { runProperty, previousRunProperty, showPreviousProperty, clock } = player;
    const columnWidth = (WIDTH - LABEL_WIDTH) / columns.length;
    const hasGoals = columns.some(({ goal }) => goal);
    const previousRow = hasGoals ? 3 : 2;
    const rowY = (row: number) => row * ROW_HEIGHT;

    const previousCells = new Node({
      visibleProperty: new DerivedProperty(
        [previousRunProperty, showPreviousProperty],
        (run, isShown) => run !== null && isShown,
      ),
      children: [
        createText(strings.previousRunStringProperty, LABEL_WIDTH - 10, {
          fill: PIDControllerColors.previousRunColorProperty,
          top: rowY(previousRow),
        }),
      ],
    });
    this.children = [
      new Line(0, ROW_HEIGHT - 3, WIDTH, ROW_HEIGHT - 3, { stroke: PIDControllerColors.graphGridColorProperty }),
      createText(strings.resultsStringProperty, LABEL_WIDTH - 10, { font: FONTS.TITLE }),
      createText(strings.thisRunStringProperty, LABEL_WIDTH - 10, { top: rowY(1) }),
      ...(hasGoals ? [createText(strings.goalStringProperty, LABEL_WIDTH - 10, { top: rowY(2) })] : []),
      previousCells,
    ];

    columns.forEach(({ title, textOf, dependencies, goal }, i) => {
      const left = LABEL_WIDTH + i * columnWidth;
      const maxWidth = columnWidth - 10;
      this.addChild(createText(title, maxWidth, { left }));
      const resultProperty = DerivedProperty.deriveAny([runProperty, clock.isOverProperty, ...dependencies], () =>
        clock.isOverProperty.value ? textOf(runProperty.value) : NOT_YET,
      );
      const result = createText(resultProperty, maxWidth, { left, top: rowY(1) });
      this.addChild(result);
      if (goal) {
        this.addChild(createText(goal.text, maxWidth, { left, top: rowY(2) }));
        new DerivedProperty([runProperty, clock.isOverProperty], (run, isOver) => {
          if (!isOver) {
            return PIDControllerColors.textColorProperty;
          }
          return goal.isMet(run) ? PIDControllerColors.successColorProperty : PIDControllerColors.warningColorProperty;
        }).link((color) => {
          result.fill = color;
        });
      }
      const previousTextProperty = DerivedProperty.deriveAny([previousRunProperty, ...dependencies], () =>
        previousRunProperty.value ? textOf(previousRunProperty.value) : NOT_YET,
      );
      previousCells.addChild(
        createText(previousTextProperty, maxWidth, {
          fill: PIDControllerColors.previousRunColorProperty,
          left,
          top: rowY(previousRow),
        }),
      );
    });
  }
}
