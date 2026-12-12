/**
 * Deterministic PRNG for the practice section (roadmap R10b).
 *
 * mulberry32: a tiny, well-tested 32-bit generator. The whole practice
 * feature rests on one promise — **the same seed always produces the same
 * data and the same challenge** — so a learner can save a challenge, share
 * its seed with a friend, and both see exactly the same problem.
 */

/** Returns a seeded generator function producing floats in [0, 1). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Random element of `arr` (deterministic given the generator). */
export function pick<T>(rng: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

/** Random integer in [min, max] inclusive. */
export function randInt(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

/**
 * Shuffle (Fisher-Yates, in place on a copy) and return the first `n`
 * elements — used to sample distinct product names without replacement.
 */
export function sample<T>(rng: () => number, arr: readonly T[], n: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, n);
}
