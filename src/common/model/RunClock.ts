/**
 * RunClock.ts
 *
 * Time since the controller was switched on. The clock stops when the run is over,
 * and playing again from there starts from the beginning.
 */

import { DerivedProperty, Emitter, type TReadOnlyProperty } from "scenerystack/axon";
import { clamp } from "scenerystack/dot";
import { TimeSpeed } from "scenerystack/scenery-phet";
import { FAST_TIME_FACTOR, NORMAL_TIME_FACTOR, SLOW_TIME_FACTOR } from "../../PIDControllerConstants.js";
import { TimeModel } from "../TimeModel.js";

export class RunClock {
  public readonly timer = new TimeModel({
    timeSpeedMultipliers: new Map([
      [TimeSpeed.FAST, FAST_TIME_FACTOR],
      [TimeSpeed.NORMAL, NORMAL_TIME_FACTOR],
      [TimeSpeed.SLOW, SLOW_TIME_FACTOR],
    ]),
  });

  public readonly hasStartedProperty: TReadOnlyProperty<boolean>;
  public readonly isOverProperty: TReadOnlyProperty<boolean>;

  /** Fires when the run begins. */
  public readonly startedEmitter = new Emitter();
  /** Fires when the run is over and everything that depends on the time is up to date. */
  public readonly finishedEmitter = new Emitter();

  private readonly durationProperty: TReadOnlyProperty<number>;

  /** @param durationProperty - length of the run (s). Call rewind() when its settings change. */
  public constructor(durationProperty: TReadOnlyProperty<number>) {
    this.durationProperty = durationProperty;
    this.hasStartedProperty = new DerivedProperty([this.timer.timeProperty], (time) => time > 0);
    this.isOverProperty = new DerivedProperty(
      [this.timer.timeProperty, durationProperty],
      (time, duration) => time >= duration,
    );
    this.timer.isPlayingProperty.lazyLink((isPlaying) => {
      if (isPlaying && this.isOverProperty.value) {
        this.timer.timeProperty.value = 0;
      }
    });
  }

  public step(dt: number): void {
    const elapsed = this.timer.scaledDt(dt);
    if (elapsed > 0) {
      this.advance(elapsed);
    }
  }

  /** Moves the clock, playing or not, and keeps it within the run. */
  public advance(elapsed: number): void {
    const wasOver = this.isOverProperty.value;
    const hadStarted = this.hasStartedProperty.value;
    const time = clamp(this.timer.timeProperty.value + elapsed, 0, this.durationProperty.value);
    if (!hadStarted && time > 0) {
      this.startedEmitter.emit();
    }
    this.timer.timeProperty.value = time;
    if (this.isOverProperty.value) {
      this.timer.isPlayingProperty.value = false;
      if (!wasOver) {
        this.finishedEmitter.emit();
      }
    }
  }

  /** Goes back to the start and waits. */
  public rewind(): void {
    this.timer.isPlayingProperty.value = false;
    this.timer.timeProperty.value = 0;
  }

  public reset(): void {
    this.timer.reset();
  }

  public dispose(): void {
    this.hasStartedProperty.dispose();
    this.isOverProperty.dispose();
    this.startedEmitter.dispose();
    this.finishedEmitter.dispose();
    this.timer.dispose();
  }
}
