// Constants
import { MAX_LENGTH } from "../constants.js";
// Unions
import type { NoiseLevel } from "../unions/noise.js";

/**
 * Why a configuration was rejected:
 * - `"order"`: the characters are not `zero < first <= last`.
 * - `"character"`: a value that is not a single character, a character above `U+FFFF`, or a range that includes
 *   the surrogates (`U+D800` to `U+DFFF`).
 * - `"length"`: `ln` and `lz` must be whole numbers of at least `1`, with `ln + lz` at most `32`.
 * - `"threshold"`: the threshold factor is not a number from `0` to `1`.
 * - `"few-characters"`: a character set without the zero and at least one digit.
 * - `"unsorted"`: the characters of a set are not sorted by their code, or one repeats.
 * - `"noise"`: an unknown noise level, or one that doesn't leave 2 digits of `lz` for the order.
 */
export type CreateErrorType = "order" | "character" | "length" | "threshold" | "few-characters" | "unsorted" | "noise";

/** The code of a character as `U+XXXX`. */
const code = (character: string) => `U+${character.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}`;

/**
 * Returned (never thrown) by `Staquia.create`, `Staquia.fromCharacters` and the presets with options when the
 * configuration is not valid; its `type` tells why. The checks are cheap and run once, when the system is
 * created, so every system that exists is valid. The same rules and messages as the Rust and Python libraries.
 *
 * @example
 * import Staquia from "staquia";
 *
 * const result = Staquia.create("!", "a", "z", 0, 15, 0.15);
 * if (!result.ok) console.log(result.error.type); // "length"
 *
 * @group Errors
 */
export default class CreateError extends Error {
  #type: CreateErrorType;

  /** Why the configuration was rejected, see `CreateErrorType`. */
  get type() {
    return this.#type;
  }

  /**
   * @param message The human-readable error description.
   * @param type Why the configuration was rejected.
   */
  constructor(message: string, type: CreateErrorType) {
    super(message);
    this.#type = type;
  }

  /** The characters are not `zero < first <= last`. */
  static order(zero: string, first: string, last: string) {
    return new CreateError(`The characters must be zero < first <= last (got '${zero}', '${first}', '${last}').`, "order");
  }

  /** A character above `U+FFFF`, or the last of a range that includes the surrogates. */
  static character(character: string) {
    return new CreateError(
      `The character ${code(character)} can't be used: use characters up to U+FFFF and leave the surrogates (U+D800 to U+DFFF) out of the range.`,
      "character",
    );
  }

  /** The zero, first or last is not a single character. */
  static notACharacter(value: unknown) {
    return new CreateError(`The zero, first and last digits must be single characters (got ${JSON.stringify(value) ?? String(value)}).`, "character");
  }

  /** `ln` or `lz` below `1`, not whole, or `ln + lz` above `32`. */
  static length(ln: number, lz: number) {
    return new CreateError(`The lengths must be ln >= 1, lz >= 1 and ln + lz <= ${MAX_LENGTH} (got ln = ${ln}, lz = ${lz}).`, "length");
  }

  /** The threshold factor is not a number from `0` to `1`. */
  static threshold(factor: number) {
    return new CreateError(`The threshold factor must be from 0 to 1 (got ${factor}).`, "threshold");
  }

  /** A character set without the zero and at least one digit. */
  static fewCharacters(count: number) {
    return new CreateError(`A character set needs the zero and at least one digit (got ${count} characters).`, "few-characters");
  }

  /** The character at `index` is not greater than the one before it. */
  static unsorted(index: number) {
    return new CreateError(
      `The characters of a set must be sorted by their code without repeating any (the character at index ${index} is not greater than the one before it).`,
      "unsorted",
    );
  }

  /** The noise takes so many digits of `lz` that less than 2 are left for the order. */
  static noise(lz: number, noise: NoiseLevel, digits: number) {
    return new CreateError(
      `The noise '${noise}' takes ${digits} digits of lz, which must leave at least 2 for the order: lz >= ${digits + 2} (got lz = ${lz}).`,
      "noise",
    );
  }

  /** A noise that is not `"off"`, `"low"` or `"high"`. */
  static unknownNoise(value: unknown) {
    return new CreateError(`The noise must be 'off', 'low' or 'high' (got ${JSON.stringify(value) ?? String(value)}).`, "noise");
  }
}
