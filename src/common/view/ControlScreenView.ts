/**
 * ControlScreenView.ts
 *
 * The layout every screen shares: the cup, two graphs, the results and the time
 * controls on the left, and a control panel on the right.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { Node } from "scenerystack/scenery";
import { ScreenView, type ScreenViewOptions } from "scenerystack/sim";
import { StringManager } from "../../i18n/StringManager.js";
import { APPARATUS_WIDTH, GRAPH_WIDTH, SCREEN_VIEW_MARGIN, TITLE_HEIGHT } from "../../PIDControllerConstants.js";
import type { RunPlayer } from "../model/RunPlayer.js";
import { CupNode } from "./CupNode.js";
import { createRunTimeControl } from "./createRunTimeControl.js";
import { createBackground, createResetAllButton } from "./createScreenControls.js";
import { type ResultColumn, ResultsTableNode } from "./ResultsTableNode.js";
import { RunGraphNode, type RunGraphSpec } from "./RunGraphNode.js";
import { describeState } from "./runDescriptions.js";

const COLUMN_GAP = 14;
const GRAPH_GAP = 10;
const TABLE_TOP = 446;

export type ControlScreenContent = {
  readonly temperatureGraph: RunGraphSpec;
  readonly powerGraph: RunGraphSpec;
  readonly resultColumns: readonly ResultColumn[];
  /** What the run showed, once it is over. */
  readonly resultProperty: TReadOnlyProperty<string>;
  readonly controlPanel: Node & { readonly focusOrder: Node[] };
  /** Whether the sensor can differ from the true temperature. */
  readonly isSensorShownProperty?: TReadOnlyProperty<boolean>;
};

export class ControlScreenView extends ScreenView {
  protected constructor(
    model: { readonly player: RunPlayer; reset: () => void },
    content: ControlScreenContent,
    options: ScreenViewOptions,
  ) {
    super(options);
    const { player } = model;
    const a11y = StringManager.getInstance().getCommonA11yStrings();
    const { controlPanel, resultProperty } = content;

    const cup = new CupNode(player, content.isSensorShownProperty);
    cup.translate(SCREEN_VIEW_MARGIN, SCREEN_VIEW_MARGIN);

    const graphX = SCREEN_VIEW_MARGIN + APPARATUS_WIDTH + COLUMN_GAP;
    const temperatureGraph = new RunGraphNode(content.temperatureGraph, player);
    temperatureGraph.translate(graphX, SCREEN_VIEW_MARGIN);
    const powerGraph = new RunGraphNode(content.powerGraph, player);
    powerGraph.translate(graphX, SCREEN_VIEW_MARGIN + TITLE_HEIGHT + content.temperatureGraph.height + GRAPH_GAP);

    const table = new ResultsTableNode(content.resultColumns, player);
    table.translate(SCREEN_VIEW_MARGIN, TABLE_TOP);

    const timeControl = createRunTimeControl(
      player.clock,
      () => describeState(player),
      () => resultProperty.value,
    );
    timeControl.centerX = SCREEN_VIEW_MARGIN + (APPARATUS_WIDTH + COLUMN_GAP + GRAPH_WIDTH) / 2;
    timeControl.bottom = this.layoutBounds.maxY - SCREEN_VIEW_MARGIN / 2;

    controlPanel.right = this.layoutBounds.maxX - SCREEN_VIEW_MARGIN;
    controlPanel.top = SCREEN_VIEW_MARGIN;

    const resetAllButton = createResetAllButton(
      this.layoutBounds,
      a11y.resetAllHelpStringProperty,
      a11y.resetAllStringProperty,
      () => {
        this.interruptSubtreeInput();
        model.reset();
      },
    );

    for (const node of [
      createBackground(this.layoutBounds),
      cup,
      temperatureGraph,
      powerGraph,
      table,
      timeControl,
      controlPanel,
      resetAllButton,
    ]) {
      this.addChild(node);
    }
    this.addChild(new Node({ pdomOrder: [...controlPanel.focusOrder, timeControl, resetAllButton] }));
  }
}
