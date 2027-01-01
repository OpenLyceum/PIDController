/**
 * createRunTimeControl.ts
 *
 * Play, pause, step and speed controls for one run. They say the temperature and
 * power after each step, and the result when the run is over.
 */

import { toFixed } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { TimeControlNode } from "scenerystack/scenery-phet";
import { StringManager } from "../../i18n/StringManager.js";
import { STEP_BUTTON_TIME } from "../../PIDControllerConstants.js";
import type { RunClock } from "../model/RunClock.js";
import {
  FLAT_PLAY_PAUSE_STEP_BUTTON_OPTIONS,
  TIME_CONTROL_SPEED_RADIO_OPTIONS,
} from "../PIDControllerButtonOptions.js";

/**
 * @param createStateResponse - the temperature and power at the present time
 * @param createFinishedResponse - the result
 */
export function createRunTimeControl(
  clock: RunClock,
  createStateResponse: () => string,
  createFinishedResponse: () => string,
): TimeControlNode {
  const a11y = StringManager.getInstance().getCommonA11yStrings();
  const step = (elapsed: number) => {
    const wasOver = clock.isOverProperty.value;
    clock.advance(elapsed);
    if (clock.isOverProperty.value) {
      // finishedEmitter announces the result itself; a press after that repeats it.
      if (wasOver) {
        timeControl.addAccessibleContextResponse(createFinishedResponse());
      }
      return;
    }
    const time = StringUtils.fillIn(a11y.timePatternStringProperty.value, {
      time: toFixed(clock.timer.timeProperty.value, 0),
    });
    timeControl.addAccessibleContextResponse(`${time} ${createStateResponse()}`);
  };
  const timeControl = new TimeControlNode(clock.timer.isPlayingProperty, {
    ...TIME_CONTROL_SPEED_RADIO_OPTIONS,
    timeSpeedProperty: clock.timer.timeSpeedProperty,
    timeSpeeds: [...clock.timer.timeSpeeds],
    playPauseStepButtonOptions: {
      ...FLAT_PLAY_PAUSE_STEP_BUTTON_OPTIONS,
      includeStepBackwardButton: true,
      stepBackwardButtonOptions: {
        ...FLAT_PLAY_PAUSE_STEP_BUTTON_OPTIONS.stepBackwardButtonOptions,
        accessibleName: a11y.stepBackStringProperty,
        listener: () => step(-STEP_BUTTON_TIME),
      },
      stepForwardButtonOptions: {
        ...FLAT_PLAY_PAUSE_STEP_BUTTON_OPTIONS.stepForwardButtonOptions,
        listener: () => step(STEP_BUTTON_TIME),
      },
    },
  });
  clock.finishedEmitter.addListener(() => timeControl.addAccessibleContextResponse(createFinishedResponse()));
  return timeControl;
}
