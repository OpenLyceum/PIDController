# Model — PID Controller

Educator-facing description of what this simulation models. For the code, see
[implementation-notes.md](implementation-notes.md).

## Overview

A small cup of water stands on a plate that can heat or cool it. A controller reads the temperature and sets the power of the plate.
Students should leave able to

- explain why proportional control alone settles away from the target whenever heat is lost;
- say what the integral term does about that, and what it costs in overshoot;
- use the derivative term to damp the overshoot, and recognize its weakness for noise;
- describe how delay and limited power upset a loop that looked well tuned, and what integral windup is.

## Quantities and units

| Quantity | Symbol | Units | Value or range |
|---|---|---|---|
| Target temperature | T* | °C | 10 to 60 (Proportional), 60 (other screens) |
| Room temperature, also at the start | T₀ | °C | 20 |
| Heat capacity of the water (about 48 mL) | C | J/°C | 200 |
| Heat capacity of the plate | Cₚ | J/°C | 50 |
| Conductance, plate to water | k | W/°C | 5 |
| Heat loss rate, lid closed | h | W/°C | 0.5 to 4 (Proportional), 2 (other screens) |
| Proportional gain | K | W/°C | 5 to 60 |
| Integral gain | Kᵢ | W/(°C·s) | 0 to 3 |
| Derivative gain | K_d | W·s/°C | 0 to 400 |
| Length of a run | | s | 240 |

## Governing equations

Heat balance of the plate at temperature Tₚ and the water at temperature T, with plate power P:

- Cₚ dTₚ/dt = P − k (Tₚ − T)
- C dT/dt = k (Tₚ − T) − h (T − T₀)

The controller acts every 0.25 s on the error e = T* − (reading):

- P = K e + Kᵢ ∫ e dt − K_d d(reading)/dt

**Steady error.** With proportional control alone, the power at rest has to equal the heat loss: K e = h (T − T₀). This gives

e = h (T* − T₀) / (K + h),

which is never zero unless the target is the temperature of the room. An integral term can hold the power with no error left.

## Measurements

| Measurement | Meaning |
|---|---|
| Final error | Average of the last 10 s, minus the target |
| Overshoot | Farthest the water goes past the target, before any disturbance |
| Settling time | Time until the temperature stays within 0.5 °C of its *final* value |
| Recovery time | The same, counted from the disturbance |
| Time at power limit | Total time in which the controller asks for 400 W or more |

"Did not settle" means that the temperature was still changing in the last 20 s. A safety switch ends a run outside 0 to 80 °C.

## Proportional

Students predict whether the water settles below, at or above the target. A target below room temperature makes the plate cool, and the
error changes sign. The power graph compares the plate with the heat loss: the temperature stops changing where the two curves meet.

## Integral and Derivative

The power graph shows each term. A good sequence, starting from K = 40: add Kᵢ = 0.4 (the error goes, the overshoot grows to about 9 °C),
then K_d = 200 (the overshoot falls to about 3 °C). Halfway, the lid can open, which doubles the heat loss, or cold water can lower
the temperature by 10 °C.

## Stress Test

| Stress | Effect |
|---|---|
| Noisy sensor | Random errors with a standard deviation of 0.1 °C, the same in every run |
| Sensor 2 s late | The controller sees the temperature of 2 s ago |
| Power limit | The plate delivers at most 400 W, heating or cooling |

The lid always opens after 120 s. The goals are an overshoot of at most 3 °C, an error of at most 1 °C during the last 60 s, and at
most 45 s at the power limit. They count as passed only with all three stresses on. The starting gains meet them without stresses.

With limited power, the integral keeps growing while the plate can do no more, and has to be unwound by overshooting. "Stop integral at the
limit" prevents this. Example that passes: K = 40, Kᵢ = 1.0, K_d = 150, with the integral stopped at the limit.

## Simplifications and assumptions

- The water is well mixed, and the plate has one temperature.
- The first two screens have a perfect sensor and unlimited power. At K = 60 the controller first asks for 2400 W, far more than a real cup warmer.
- The plate cools as readily as it heats, as an ideal thermoelectric plate would.
- Evaporation is part of the heat loss rate, and the amount of water stays the same.
- Cold water replaces some of the warm water at once.
- Curves are cut off at the edge of the power graph.

## References

- K. J. Åström and R. M. Murray, *Feedback Systems: An Introduction for Scientists and Engineers*, chapter on PID control.
- K. J. Åström and T. Hägglund, *PID Controllers: Theory, Design, and Tuning*, 2nd ed.
