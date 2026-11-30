/**
 * The random digits of the noise: SplitMix64, the same generator as the Rust library, one state per realm (a page, a
 * worker or a Node process). It is seeded once from the platform (`crypto.getRandomValues`, `Math.random` where there
 * is no crypto API), so every client draws its own digits, and `noiseSeed` replaces the seed.
 */

/** The increment of SplitMix64 (the golden ratio). */
const GAMMA = 0x9e3779b97f4a7c15n;
/** The first multiplier of the SplitMix64 mix. */
const MIX_1 = 0xbf58476d1ce4e5b9n;
/** The second multiplier of the SplitMix64 mix. */
const MIX_2 = 0x94d049bb133111ebn;
/** `2^53`: a draw keeps the 53 bits a number can hold. */
const TWO_TO_53 = 9007199254740992;

/**
 * A seed from the platform: two random words of `crypto.getRandomValues`, or of `Math.random` where it is missing or
 * fails. `getRandomValues` also works on plain HTTP (only `crypto.subtle` and `randomUUID` need a secure context), and
 * nothing here ever throws.
 */
function platformSeed(): bigint {
  const words = new Uint32Array(2);
  try {
    globalThis.crypto.getRandomValues(words);
  } catch {
    words[0] = Math.random() * 4294967296;
    words[1] = Math.random() * 4294967296;
  }
  return (BigInt(words[0]!) << 32n) | BigInt(words[1]!);
}

/** The SplitMix64 state. */
let state = platformSeed();

/**
 * Seeds the noise, so the random digits are the same on every run with the same seed (the Rust `noise_seed` gives the
 * same digits). Without a seed, a new one is taken from the platform.
 *
 * You never need it in production: every page, worker or process is seeded from the platform at start. Use it in
 * tests, or to inject a seed of your own. Never give every client the same seed (a constant or the clock), or they all
 * draw the same digits and collide again.
 *
 * @example
 * import Staquia, { noiseSeed } from "staquia";
 *
 * noiseSeed(42);
 * const start = Staquia.alphabet().start(); // the same position on every run
 *
 * @param seed An integer (only its 64 lowest bits are used), or nothing for a new seed from the platform.
 */
export function noiseSeed(seed?: number | bigint): void {
  if (seed === undefined) state = platformSeed();
  else if (typeof seed === "bigint") state = BigInt.asUintN(64, seed);
  else state = BigInt.asUintN(64, BigInt(Number.isFinite(seed) ? Math.trunc(seed) : 0));
}

/** The next number of the noise: from `0` (included) to `1` (excluded). */
export function random(): number {
  state = BigInt.asUintN(64, state + GAMMA);
  let z = state;
  z = BigInt.asUintN(64, (z ^ (z >> 30n)) * MIX_1);
  z = BigInt.asUintN(64, (z ^ (z >> 27n)) * MIX_2);
  z ^= z >> 31n;
  return Number(z >> 11n) / TWO_TO_53;
}
