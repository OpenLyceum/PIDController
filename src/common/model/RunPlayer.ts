/**
 * RunPlayer.ts
 *
 * Plays the run that belongs to the present settings. Changing a setting goes back
 * to the start; the last run that was watched to its end stays for comparison.
 */

import { BooleanProperty, DerivedProperty, Property, type TReadOnlyProperty } from "scenerystack/axon";
import { ControlRun, type RunSettings } from "./ControlRun.js";
import { RunClock } from "./RunClock.js";

export class RunPlayer {
  public readonly runProperty: TReadOnlyProperty<ControlRun>;
  public readonly clock: RunClock;

  /** The last finished run with other settings. */
  public readonly previousRunProperty = new Property<ControlRun | null>(null);
  public readonly showPreviousProperty = new BooleanProperty(true);

  private readonly durationProperty: TReadOnlyProperty<number>;
  /** Set when the present run has been watched to its end. */
  private finishedRun: ControlRun | null = null;

  public constructor(settingsProperty: TReadOnlyProperty<RunSettings>) {
    this.runProperty = new DerivedProperty([settingsProperty], (settings) => new ControlRun(settings));
    this.durationProperty = new DerivedProperty([this.runProperty], (run) => run.duration);
    this.clock = new RunClock(this.durationProperty);
    this.clock.finishedEmitter.addListener(() => {
      this.finishedRun = this.runProperty.value;
    });
    this.runProperty.lazyLink(() => {
      if (this.finishedRun) {
        this.previousRunProperty.value = this.finishedRun;
        this.finishedRun = null;
      }
      this.clock.rewind();
    });
  }

  public step(dt: number): void {
    this.clock.step(dt);
  }

  /** Call after the settings have been reset. */
  public reset(): void {
    this.clock.reset();
    this.finishedRun = null;
    this.previousRunProperty.reset();
    this.showPreviousProperty.reset();
  }

  public dispose(): void {
    this.clock.dispose();
    this.durationProperty.dispose();
    this.runProperty.dispose();
    this.previousRunProperty.dispose();
    this.showPreviousProperty.dispose();
  }
}
