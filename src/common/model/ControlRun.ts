/**
 * ControlRun.ts
 *
 * One complete run of the controller, worked out at once from its settings. The
 * plate heats the water, the water loses heat to the room, and the controller
 * reads the sensor and sets the power at fixed intervals.
 */

import { clamp, roundSymmetric } from "scenerystack/dot";
import {
  COLD_WATER_DROP,
  CONTROL_INTERVAL,
  DISTURBANCE_TIME,
  FINAL_AVERAGE_TIME,
  NOISE_SEED,
  OPEN_LID_FACTOR,
  PLATE_CONDUCTANCE,
  PLATE_HEAT_CAPACITY,
  POWER_LIMIT,
  ROOM_TEMPERATURE,
  RUN_DURATION,
  SAFE_TEMPERATURE_RANGE,
  SENSOR_DELAY,
  SENSOR_NOISE,
  SETTLED_MARGIN,
  SETTLING_BAND,
  TOLERANCE_TIME,
  WATER_HEAT_CAPACITY,
} from "../../PIDControllerConstants.js";
import { createGaussianNoise } from "./createGaussianNoise.js";

/** What happens halfway through the run. */
export type Disturbance = "none" | "lid" | "coldWater";

export type RunSettings = {
  /** Target temperature (°C). */
  readonly target: number;
  /** Heat flow from the water to the room with the lid closed (W/°C). */
  readonly heatLoss: number;
  readonly proportionalGain: number;
  readonly integralGain: number;
  readonly derivativeGain: number;
  readonly disturbance: Disturbance;
  readonly hasNoise: boolean;
  readonly hasDelay: boolean;
  readonly hasPowerLimit: boolean;
  /** Stops the integral from growing while the plate is at its limit. */
  readonly hasAntiWindup: boolean;
};

const SAMPLE_COUNT = roundSymmetric(RUN_DURATION / CONTROL_INTERVAL) + 1;
const DISTURBANCE_INDEX = roundSymmetric(DISTURBANCE_TIME / CONTROL_INTERVAL);
const DELAY_SAMPLES = roundSymmetric(SENSOR_DELAY / CONTROL_INTERVAL);
const NOISE = createGaussianNoise(NOISE_SEED, SAMPLE_COUNT).map((value) => value * SENSOR_NOISE);

const mean = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

type HeatState = { readonly water: number; readonly plate: number };

/** Runge–Kutta step of the two heat-balance equations, with constant power. */
function stepHeat(state: HeatState, power: number, heatLoss: number, dt: number): HeatState {
  const rate = ({ water, plate }: HeatState): HeatState => {
    const flow = PLATE_CONDUCTANCE * (plate - water);
    return {
      plate: (power - flow) / PLATE_HEAT_CAPACITY,
      water: (flow - heatLoss * (water - ROOM_TEMPERATURE)) / WATER_HEAT_CAPACITY,
    };
  };
  const along = (slope: HeatState, time: number): HeatState => ({
    water: state.water + slope.water * time,
    plate: state.plate + slope.plate * time,
  });
  const k1 = rate(state);
  const k2 = rate(along(k1, dt / 2));
  const k3 = rate(along(k2, dt / 2));
  const k4 = rate(along(k3, dt));
  return along(
    {
      water: (k1.water + 2 * k2.water + 2 * k3.water + k4.water) / 6,
      plate: (k1.plate + 2 * k2.plate + 2 * k3.plate + k4.plate) / 6,
    },
    dt,
  );
}

export class ControlRun {
  /** Samples CONTROL_INTERVAL apart, from the start to the end of the run. */
  public readonly temperatures: number[] = [];
  /** What the sensor reports (°C). */
  public readonly readings: number[] = [];
  /** What the controller asks for, and its three terms (W). */
  public readonly requests: number[] = [];
  public readonly proportionalTerms: number[] = [];
  public readonly integralTerms: number[] = [];
  public readonly derivativeTerms: number[] = [];
  /** What the plate delivers (W). */
  public readonly powers: number[] = [];
  /** Heat that the water loses to the room (W). */
  public readonly heatLosses: number[] = [];

  /** Whether the safety switch ended the run early. */
  public readonly isTripped: boolean;
  /** Length of the run (s). */
  public readonly duration: number;

  /** Farthest the temperature goes beyond the target before any disturbance (°C). */
  public readonly overshoot: number;
  /** Time to settle after the start (s), or null if it does not settle in time. */
  public readonly settlingTime: number | null;
  /** Time to settle again after the disturbance (s); null if it does not, or if there is none. */
  public readonly recoveryTime: number | null;
  /** Final temperature minus the target (°C), or null if the temperature does not settle. */
  public readonly finalError: number | null;
  /** Largest distance from the target near the end of the run (°C). */
  public readonly lateDeviation: number;
  /** Total time with the plate at its power limit (s). */
  public readonly timeAtLimit: number;

  public readonly settings: RunSettings;

  public constructor(settings: RunSettings) {
    this.settings = settings;
    this.isTripped = this.simulate();
    const last = this.temperatures.length - 1;
    this.duration = last * CONTROL_INTERVAL;

    const { target, disturbance } = settings;
    const hasDisturbance = disturbance !== "none";
    const beforeDisturbance = this.temperatures.slice(0, hasDisturbance ? DISTURBANCE_INDEX : undefined);
    const direction = Math.sign(target - ROOM_TEMPERATURE);
    this.overshoot = Math.max(0, ...beforeDisturbance.map((temperature) => direction * (temperature - target)));
    this.settlingTime = this.isTripped ? null : ControlRun.settlingTimeOf(beforeDisturbance);
    const afterDisturbance = this.temperatures.slice(DISTURBANCE_INDEX);
    this.recoveryTime = hasDisturbance && !this.isTripped ? ControlRun.settlingTimeOf(afterDisturbance) : null;
    const isSettledAtEnd = (hasDisturbance ? this.recoveryTime : this.settlingTime) !== null;
    this.finalError = isSettledAtEnd ? ControlRun.finalValueOf(this.temperatures) - target : null;
    this.lateDeviation = this.isTripped
      ? Number.POSITIVE_INFINITY
      : Math.max(
          ...this.temperatures
            .slice(-roundSymmetric(TOLERANCE_TIME / CONTROL_INTERVAL))
            .map((temperature) => Math.abs(temperature - target)),
        );
    this.timeAtLimit = settings.hasPowerLimit
      ? this.requests.filter((request) => Math.abs(request) >= POWER_LIMIT).length * CONTROL_INTERVAL
      : 0;
  }

  /** The sample that is current at a time (s). */
  public indexAt(time: number): number {
    return clamp(Math.floor(time / CONTROL_INTERVAL + 1e-6), 0, this.temperatures.length - 1);
  }

  /** Whether the disturbance has happened by a time (s). */
  public isDisturbedAt(time: number): boolean {
    return this.settings.disturbance !== "none" && time >= DISTURBANCE_TIME;
  }

  /** Fills in the samples and returns whether the safety switch ended the run. */
  private simulate(): boolean {
    const { settings } = this;
    let state: HeatState = { water: ROOM_TEMPERATURE, plate: ROOM_TEMPERATURE };
    let integralTerm = 0;
    for (let i = 0; i < SAMPLE_COUNT; i++) {
      if (i === DISTURBANCE_INDEX && settings.disturbance === "coldWater") {
        state = { ...state, water: state.water - COLD_WATER_DROP };
      }
      const isLidOpen = settings.disturbance === "lid" && i >= DISTURBANCE_INDEX;
      const heatLoss = settings.heatLoss * (isLidOpen ? OPEN_LID_FACTOR : 1);
      this.temperatures.push(state.water);
      this.heatLosses.push(heatLoss * (state.water - ROOM_TEMPERATURE));

      integralTerm = this.control(i, integralTerm);
      if (!SAFE_TEMPERATURE_RANGE.contains(state.water)) {
        return true;
      }
      state = stepHeat(state, this.powers[i] ?? 0, heatLoss, CONTROL_INTERVAL);
    }
    return false;
  }

  /** Reads the sensor and sets the power at sample i. Returns the new integral term (W). */
  private control(i: number, oldIntegralTerm: number): number {
    const { settings } = this;
    const sensed = this.temperatures[Math.max(0, i - (settings.hasDelay ? DELAY_SAMPLES : 0))] ?? ROOM_TEMPERATURE;
    const reading = sensed + (settings.hasNoise ? (NOISE[i] ?? 0) : 0);
    const error = settings.target - reading;
    const previousReading = this.readings[i - 1] ?? reading;
    const proportionalTerm = settings.proportionalGain * error;
    // It acts on the reading, so moving the target could never jolt the power.
    const derivativeTerm = (-settings.derivativeGain * (reading - previousReading)) / CONTROL_INTERVAL;
    const limit = settings.hasPowerLimit ? POWER_LIMIT : Number.POSITIVE_INFINITY;

    let integralTerm = oldIntegralTerm + settings.integralGain * error * CONTROL_INTERVAL;
    const wouldRequest = proportionalTerm + integralTerm + derivativeTerm;
    if (settings.hasAntiWindup && Math.abs(wouldRequest) > limit && Math.sign(wouldRequest) === Math.sign(error)) {
      integralTerm = oldIntegralTerm;
    }
    const request = proportionalTerm + integralTerm + derivativeTerm;

    this.readings.push(reading);
    this.proportionalTerms.push(proportionalTerm);
    this.integralTerms.push(integralTerm);
    this.derivativeTerms.push(derivativeTerm);
    this.requests.push(request);
    this.powers.push(clamp(request, -limit, limit));
    return integralTerm;
  }

  private static finalValueOf(temperatures: readonly number[]): number {
    return mean(temperatures.slice(-roundSymmetric(FINAL_AVERAGE_TIME / CONTROL_INTERVAL)));
  }

  private static settlingTimeOf(temperatures: readonly number[]): number | null {
    const finalValue = ControlRun.finalValueOf(temperatures);
    const lastOutside = temperatures.findLastIndex((temperature) => Math.abs(temperature - finalValue) > SETTLING_BAND);
    const time = (lastOutside + 1) * CONTROL_INTERVAL;
    return time <= temperatures.length * CONTROL_INTERVAL - SETTLED_MARGIN ? time : null;
  }
}
