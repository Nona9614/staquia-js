/** No random digits. */
export const NOISE_OFF = 0 as const;
/** One random digit. */
export const NOISE_LOW = 1 as const;
/** Two random digits. */
export const NOISE_HIGH = 2 as const;

/**
 * Internal: the number of random digits that end every new position (`lr` of the number system).
 *
 * @hidden
 */
type Noise = typeof NOISE_OFF | typeof NOISE_LOW | typeof NOISE_HIGH;

/**
 * How many random digits end every new position: `"off"` (none, the default), `"low"` (1) or `"high"` (2).
 *
 * When two clients move an item into the same gap at the same time, without noise both get the same position (and
 * the unique constraint of the database rejects one). With noise they get different strings, so both writes succeed
 * and the two items keep an arbitrary but stable order. The odds that two positions created at the same time
 * collide are about `1 / (base^(r-1) * (base-1))` with `r` digits: 1 in about a million for the default system with
 * `"high"`.
 *
 * The digits are taken from `lz`, which should leave at least 2 digits for the order (`lz >= digits + 2`). Only the
 * positions created by `start`, `next`, `previous` and `core` are noisy: spacing them again (`rebalance`, `sort`,
 * `set`, `repair`) is always deterministic.
 *
 * @example
 * import Staquia from "staquia";
 *
 * const system = Staquia.alphabet({ noise: "high" }).expect("a valid system");
 * const start = system.start();
 * if (start.ok) console.log(start.value.toString()); // "mmmmm" and two random digits, like "mmmmmqd"
 *
 * @group Unions
 */
export type NoiseLevel = "off" | "low" | "high";

export default Noise;
