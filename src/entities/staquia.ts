// Entities
import NumberSystem from "./number-system.js";
// Types
import { IPositionResult } from "../results/position-result.js";
// Interfaces
import IComplexSystem from "../interfaces/complex-system.js";
import IDigits from "../interfaces/digits.js";
import IPosition from "../interfaces/position.js";
import IForger from "../interfaces/forger.js";
import IStaquiaOptions, { IPresetOptions } from "../interfaces/options.js";
import IOverflowVerifier from "../interfaces/overflow-verifier.js";
import IConfigurableNoise from "../interfaces/configurable-noise.js";
import ISpacer from "../interfaces/spacer.js";
// Errors
import { IPositionError } from "../errors/position-error.js";
import CreateError from "../errors/create-error.js";
// Results
import { Err, Ok, type Result } from "../result.js";
// Unions
import { NoiseLevel } from "../unions/noise.js";
// Aggregates
import { noiseLevel } from "../aggregates/noise/levels.js";
import { alphabet, ascii, base36, defaultSystem, urlSafe } from "../aggregates/presets/index.js";
import { verifyLengths, verifyNoise, verifyRange, verifySet } from "../aggregates/definition/index.js";

/**
 * A lexicographic number system that creates **positions**: short strings that keep the order of a list.
 * Sort the items by their position string and you get the order back; moving an item only changes its own position.
 *
 * Create one with `Staquia.create` (or `Staquia.default`), then use it to create positions, or give it to a
 * `LexicalList` to keep the positions of your objects in sync. Nothing is thrown: every function that can fail
 * returns a `Result`.
 *
 * @example
 * import Staquia from "staquia";
 *
 * const system = Staquia.create("!", "a", "z", 5, 15, 0.15).expect("a valid system");
 *
 * const start = system.start(); // "mmmmm!"
 * const next = system.next(start); // "mmmmn!", stacked after start
 * const core = system.core(start, next); // "mmmmmn", between both
 *
 * if (core.ok) console.log(core.value.toString()); // "mmmmmn"
 *
 * @remarks
 * Read the guide at the [Staquia](https://nona9614.github.io/staquia/#view=get-started&lang=javascript) documentation page.
 */
export default class Staquia implements IForger, IOverflowVerifier, IConfigurableNoise, ISpacer {
  #system!: IComplexSystem;

  /** The default system, ready for production: base `1027` with low noise. See `defaultSystem` for the details. */
  static default = defaultSystem;

  /** The alphabet: `!` as the zero and the lowercase letters from `a` to `z` (base `27`). Readable positions, safe See `alphabet` for the details. */
  static alphabet = alphabet;

  /** Plain ASCII: `!` as the zero and every printable character from `#` to `~` except `'`, `\` and `` ` `` (base See `ascii` for the details. */
  static ascii = ascii;

  /** URL safe: the characters of URL safe base64 (`-`, `0`-`9`, `A`-`Z`, `_`, `a`-`z`) sorted by their code, `-` as See `urlSafe` for the details. */
  static urlSafe = urlSafe;

  /** Base 36: `0` as the zero, the digits `1`-`9` and the lowercase letters (base `36`). Safe with case insensitive See `base36` for the details. */
  static base36 = base36;


  #useSystem(system: IComplexSystem) {
    this.#system = system;
    return this;
  }

  /**
   * Creates a number system from a set of characters: the zero followed by every digit, sorted by their code, so
   * its base is the number of characters. Use it when the digits are not a range, for example to leave some
   * characters out; a set whose digits are consecutive is the same system as `create` with that range, and their
   * positions are compatible.
   *
   * The characters must be sorted by their code without repeating any, and be in the Basic Multilingual Plane (up
   * to `U+FFFF`), so JavaScript, UTF-8 and UTF-16 compare them in the same order; otherwise, or with invalid
   * lengths, it returns a `CreateError`.
   *
   * @param characters The zero followed by every digit, sorted by their code.
   * @param ln The fixed length of the `N` section.
   * @param lz The max length of the `Z` section.
   * @param fϰ A factor from `0` to `1`: the threshold is reached at the length `lϰ = ceil((1 - fϰ) * (ln + lz))`.
   * @param options Replaces the classes used to create positions and numbers, see `IStaquiaOptions`.
   *
   * @example
   * import Staquia from "staquia";
   *
   * // The digits without the vowels: "0" is the zero
   * const system = Staquia.fromCharacters("0bcdfghjklmnpqrstvwxyz", 5, 15, 0.15).expect("a valid system");
   * const start = system.start();
   * if (start.ok) console.log(start.value.toString()); // "nnnnn0"
   */
  static fromCharacters(characters: string, ln: number, lz: number, fϰ: number, options?: IStaquiaOptions): Result<Staquia, CreateError> {
    const error = verifySet(characters) ?? verifyLengths(ln, lz, fϰ) ?? verifyNoise(lz, options?.noise);
    if (error) return new Err(error);
    return new Ok(new Staquia().#useSystem(new NumberSystem().useSet(characters).useLengths(ln, lz, fϰ).useOptions(options)));
  }

  /**
   * Creates a number system. Its digits are the `zero` and every character from `first` to `last`,
   * so its base is `b = (last - first) + 2` (by their unicode values).
   *
   * Use characters of the Basic Multilingual Plane (up to `U+FFFF`), so JavaScript, UTF-8 and UTF-16
   * compare them in the same order. The characters must be `zero < first <= last`, `ln` and `lz` whole numbers of
   * at least `1` with `ln + lz` at most `32`, and `fϰ` from `0` to `1`; otherwise it returns a `CreateError`.
   *
   * A configuration written by hand can only fail by a bug, so `expect` it with the reason it is valid; one that
   * comes from your users or a file, check `ok` and show the `error`.
   *
   * @param zero The character of the zero digit.
   * @param first The character of the first digit (`1`).
   * @param last The character of the last digit (`b - 1`).
   * @param ln The fixed length of the `N` section, used to stack items without making positions longer.
   * @param lz The max length of the `Z` section, used when items are moved between two others.
   * @param fϰ A factor from `0` to `1`: the threshold is reached at the length `lϰ = ceil((1 - fϰ) * (ln + lz))`.
   * @param options Replaces the classes used to create positions and numbers, see `IStaquiaOptions`.
   *
   * @example
   * import Staquia from "staquia";
   *
   * // The alphabet: "!" is 0, "a" is 1 and "z" is 26, a base 27 system
   * const alphabet = Staquia.create("!", "a", "z", 5, 15, 0.15).expect("a valid system");
   *
   * const start = alphabet.start();
   * if (start.ok) console.log(start.value.toString()); // "mmmmm!"
   *
   * // A configuration from the settings of your app
   * const result = Staquia.create("!", "a", "z", settings.ln, settings.lz, 0.15);
   * if (!result.ok) console.log(result.error.message); // why, for example "The lengths must be ln >= 1, ..."
   *
   * @returns The `Staquia` system, or a `CreateError` when the configuration is not valid.
   */
  static create(zero: string, first: string, last: string, ln: number, lz: number, fϰ: number, options?: IStaquiaOptions): Result<Staquia, CreateError> {
    const error = verifyRange(zero, first, last) ?? verifyLengths(ln, lz, fϰ) ?? verifyNoise(lz, options?.noise);
    if (error) return new Err(error);
    return new Ok(new Staquia().#useSystem(new NumberSystem().useCharacters(zero, first, last).useLengths(ln, lz, fϰ).useOptions(options)));
  }

  /** {@inheritDoc IForger.from} */
  from(number: IDigits): IPositionResult {
    return this.#system.from(number);
  }

  /** {@inheritDoc IForger.forge} */
  forge(string: string): IPositionResult {
    return this.#system.forge(string);
  }

  /** How many random digits end every new position, see `NoiseLevel`. */
  get noise(): NoiseLevel {
    return noiseLevel(this.#system.lr);
  }

  /**
   * {@inheritDoc IForger.start}

   */
  start(): IPositionResult {
    return this.#system.start();
  }

  /**
   * {@inheritDoc IForger.core}

   */
  core(previous: IPosition | IPositionResult, next: IPosition | IPositionResult): IPositionResult {
    return this.#system.core(previous, next);
  }

  /**
   * {@inheritDoc IForger.next}

   */
  next(reference: IPosition | IPositionResult): IPositionResult {
    return this.#system.next(reference);
  }

  /**
   * {@inheritDoc IForger.previous}

   */
  previous(reference: IPosition | IPositionResult): IPositionResult {
    return this.#system.previous(reference);
  }

  /** {@inheritDoc IConfigurableNoise.noisy} */
  noisy(): void {
    this.#system.noisy();
  }

  /** {@inheritDoc IConfigurableNoise.deterministic} */
  deterministic(): void {
    this.#system.deterministic();
  }

  /** {@inheritDoc ISpacer.spread} */
  spread(left: IPosition, right: IPosition, count: number): IPosition[] | undefined {
    return this.#system.spread(left, right, count);
  }

  /** {@inheritDoc ISpacer.stackRoom} */
  stackRoom(count: number): IPositionError | undefined {
    return this.#system.stackRoom(count);
  }

  /** {@inheritDoc IOverflowVerifier.hasOverflow} */
  hasOverflow(position: IPosition): boolean {
    // The length measured when the position was created, like the `OverflowError`
    return position.length > this.#system.lmax;
  }
  /** {@inheritDoc IOverflowVerifier.isThresholdReached} */
  isThresholdReached(position: IPosition): boolean {
    // The length measured when the position was created, like the `ThresholdReachedError`
    return position.length >= this.#system.lϰ;
  }
  /**
   * Whether the random digits of the noise can't fit whole after a position: its length (measured when it was
   * created) is above `ln + lu`, so the positions created right after it in its gap are more likely to collide.
   * Always `false` without noise.
   */
  isCollisionRisk(position: IPosition): boolean {
    return this.#system.isCollisionRisk(position);
  }
}
