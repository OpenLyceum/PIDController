/**
 * createGaussianNoise.ts
 *
 * Normally distributed random numbers that are the same for the same seed.
 */

/** Numerical Recipes' linear congruential generator. */
const MULTIPLIER = 1664525;
const INCREMENT = 1013904223;
const MODULUS = 2 ** 32;

/** Box–Muller transform of a seeded uniform sequence: mean 0, standard deviation 1. */
export function createGaussianNoise(seed: number, count: number): number[] {
  let state = seed;
  const nextUniform = () => {
    state = (Math.imul(state, MULTIPLIER) + INCREMENT) >>> 0;
    return (state + 0.5) / MODULUS;
  };
  return Array.from({ length: count }, () => {
    const radius = Math.sqrt(-2 * Math.log(nextUniform()));
    return radius * Math.cos(2 * Math.PI * nextUniform());
  });
}
