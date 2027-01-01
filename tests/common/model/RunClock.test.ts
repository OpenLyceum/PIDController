import { NumberProperty } from "scenerystack/axon";
import { TimeSpeed } from "scenerystack/scenery-phet";
import { describe, expect, it } from "vitest";
import { RunClock } from "../../../src/common/model/RunClock.js";

function createClock() {
  const clock = new RunClock(new NumberProperty(10));
  const events: string[] = [];
  clock.startedEmitter.addListener(() => events.push("started"));
  clock.finishedEmitter.addListener(() => events.push(`finished, over: ${clock.isOverProperty.value}`));
  return { clock, events };
}

describe("RunClock", () => {
  it("stops when the run is over, and announces each run once", () => {
    const { clock, events } = createClock();
    clock.step(0.2);
    expect(clock.timer.timeProperty.value).toBe(0);
    clock.timer.isPlayingProperty.value = true;
    for (let i = 0; i < 5; i++) {
      clock.step(0.2);
    }
    expect(clock.timer.timeProperty.value).toBe(10);
    expect(clock.timer.isPlayingProperty.value).toBe(false);
    clock.advance(1);
    expect(events).toEqual(["started", "finished, over: true"]);
    clock.timer.isPlayingProperty.value = true;
    expect(clock.timer.timeProperty.value).toBe(0);
    clock.step(0.2);
    expect(events).toHaveLength(3);
  });

  it("steps both ways within the run while paused", () => {
    const { clock } = createClock();
    clock.advance(-1);
    expect(clock.hasStartedProperty.value).toBe(false);
    clock.advance(3);
    clock.advance(-1);
    expect(clock.timer.timeProperty.value).toBeCloseTo(2);
    clock.rewind();
    expect(clock.hasStartedProperty.value).toBe(false);
  });

  it("runs a quarter as fast at the slow speed", () => {
    const { clock } = createClock();
    clock.timer.timeSpeedProperty.value = TimeSpeed.SLOW;
    clock.timer.isPlayingProperty.value = true;
    clock.step(0.2);
    expect(clock.timer.timeProperty.value).toBeCloseTo(1);
  });
});
