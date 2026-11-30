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
// Unions
import { NoiseLevel } from "../unions/noise.js";
// Aggregates
import { noiseLevel } from "../aggregates/noise/levels.js";


/** The characters of `Staquia.ascii()`: `!` as the zero and printable ASCII from `#` to `~` without `'`, `\` and `` ` ``. */
const ASCII = "!#$%&()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqrstuvwxyz{|}~";
/** The characters of `Staquia.urlSafe()`: the URL safe base64 characters sorted by their code, `-` as the zero. */
const URL_SAFE = "-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz";
/** The characters of `Staquia.base36()`: `0` as the zero, the digits and the lowercase letters. */
const BASE36 = "0123456789abcdefghijklmnopqrstuvwxyz";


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
 * const system = Staquia.create("!", "a", "z", 5, 15, 0.15);
 *
 * const start = system.start(); // "mmmmm!"
 * const next = system.next(start); // "mmmmn!", stacked after start
 * const core = system.core(start, next); // "mmmmmn", between both
 *
 * if (core.ok) console.log(core.value.toString()); // "mmmmmn"
 *
 * @remarks
 * Read the guide at the [Staquia](https://nona9614.github.io/staquia-js/#view=get-started&lang=javascript) documentation page.
 */
export default class Staquia implements IForger, IOverflowVerifier, IConfigurableNoise, ISpacer {
  #system!: IComplexSystem;

  /**
   * Creates the default number system, ready for production: the zero `!`, the digits from
   * `\u00B0` (°) to `\u04B1` (ұ), a base `1027` system, with `ln = 5`, `lz = 15`, `fϰ = 0.15` and low noise.
   *
   * Every preset has low noise by default (one random digit at the end of every new position, see `NoiseLevel`), so
   * two clients moving into the same gap at the same time rarely get the same position. Pass `{ noise: "off" }` for
   * the same positions every time, or `{ noise: "high" }`.
   *
   * @example
   * import Staquia from "staquia";
   *
   * const system = Staquia.default();
   * // The same as
   * const same = Staquia.create("!", "\u00B0", "\u04B1", 5, 15, 0.15, { noise: "low" });
   *
   * const start = system.start();
   * if (start.ok) console.log(start.value.toString()); // "ʰʰʰʰʰ" and a random digit
   *
   * // Without noise
   * const exact = Staquia.default({ noise: "off" }).start();
   * if (exact.ok) console.log(exact.value.toString()); // "ʰʰʰʰʰ!"
   *
   * @returns The default `Staquia` system.
   *
   * @remarks
   * Try other settings for your project in the Setup App of the
   * [documentation](https://nona9614.github.io/staquia-js/#view=setup&lang=javascript).
   */
  static default(options?: IPresetOptions) {
    return Staquia.create("!", "\u00B0", "\u04B1", options?.ln ?? 5, options?.lz ?? 15, options?.fϰ ?? 0.15, Staquia.#preset(options));
  }

  /**
   * The alphabet: `!` as the zero and the lowercase letters from `a` to `z` (base `27`). Readable positions, safe
   * in URLs, the system of every example of the documentation.
   *
   * @param options Changes the lengths, the threshold or the classes, see `IPresetOptions`.
   *
   * @example
   * import Staquia from "staquia";
   *
   * const start = Staquia.alphabet().start();
   * if (start.ok) console.log(start.value.toString()); // "mmmmm" and a random letter, like "mmmmmq"
   */
  static alphabet(options?: IPresetOptions) {
    return Staquia.create("!", "a", "z", options?.ln ?? 5, options?.lz ?? 15, options?.fϰ ?? 0.15, Staquia.#preset(options));
  }

  /**
   * Plain ASCII: `!` as the zero and every printable character from `#` to `~` except `'`, `\` and `` ` `` (base
   * `90`). The most compact choice per byte, and nothing to escape in JSON, SQL literals or logs.
   *
   * @param options Changes the lengths, the threshold or the classes, see `IPresetOptions`.
   *
   * @example
   * import Staquia from "staquia";
   *
   * const start = Staquia.ascii().start();
   * if (start.ok) console.log(start.value.toString()); // "PPPPP" and a random character
   */
  static ascii(options?: IPresetOptions) {
    return Staquia.fromCharacters(ASCII, options?.ln ?? 5, options?.lz ?? 15, options?.fϰ ?? 0.15, Staquia.#preset(options));
  }

  /**
   * URL safe: the characters of URL safe base64 (`-`, `0`-`9`, `A`-`Z`, `_`, `a`-`z`) sorted by their code, `-` as
   * the zero (base `64`). Positions go in URLs, file names and HTML ids without any encoding.
   *
   * The characters are not in the base64 order: positions are sort keys, not encoded data, so they keep the order
   * a database compares them in.
   *
   * @param options Changes the lengths, the threshold or the classes, see `IPresetOptions`.
   *
   * @example
   * import Staquia from "staquia";
   *
   * const start = Staquia.urlSafe().start();
   * if (start.ok) console.log(start.value.toString()); // "VVVVV" and a random character
   */
  static urlSafe(options?: IPresetOptions) {
    return Staquia.fromCharacters(URL_SAFE, options?.ln ?? 5, options?.lz ?? 15, options?.fϰ ?? 0.15, Staquia.#preset(options));
  }

  /**
   * Base 36: `0` as the zero, the digits `1`-`9` and the lowercase letters (base `36`). Safe with case insensitive
   * collations (the MySQL default) and where keys must be alphanumeric.
   *
   * @param options Changes the lengths, the threshold or the classes, see `IPresetOptions`.
   *
   * @example
   * import Staquia from "staquia";
   *
   * const start = Staquia.base36().start();
   * if (start.ok) console.log(start.value.toString()); // "iiiii" and a random character
   */
  static base36(options?: IPresetOptions) {
    return Staquia.fromCharacters(BASE36, options?.ln ?? 5, options?.lz ?? 15, options?.fϰ ?? 0.15, Staquia.#preset(options));
  }

  /** The options of a preset: low noise unless they say otherwise. */
  static #preset(options?: IPresetOptions): IPresetOptions {
    return { ...options, noise: options?.noise ?? "low" };
  }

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
   * to `U+FFFF`), so JavaScript, UTF-8 and UTF-16 compare them in the same order.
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
   * const system = Staquia.fromCharacters("0bcdfghjklmnpqrstvwxyz", 5, 15, 0.15);
   * const start = system.start();
   * if (start.ok) console.log(start.value.toString()); // "nnnnn0"
   */
  static fromCharacters(characters: string, ln: number, lz: number, fϰ: number, options?: IStaquiaOptions) {
    return new Staquia().#useSystem(new NumberSystem().useSet(characters).useLengths(ln, lz, fϰ).useOptions(options));
  }

  /**
   * Creates a number system. Its digits are the `zero` and every character from `first` to `last`,
   * so its base is `b = (last - first) + 2` (by their unicode values).
   *
   * Use characters of the Basic Multilingual Plane (up to `U+FFFF`), so JavaScript, UTF-8 and UTF-16
   * compare them in the same order. The characters must be `zero < first < last`.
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
   * const alphabet = Staquia.create("!", "a", "z", 5, 15, 0.15);
   *
   * const start = alphabet.start();
   * if (start.ok) console.log(start.value.toString()); // "mmmmm!"
   *
   * @returns The `Staquia` system.
   */
  static create(zero: string, first: string, last: string, ln: number, lz: number, fϰ: number, options?: IStaquiaOptions) {
    return new Staquia().#useSystem(new NumberSystem().useCharacters(zero, first, last).useLengths(ln, lz, fϰ).useOptions(options));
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
   *
   * With a `noise` other than `"off"` the position ends with that many random digits, so two clients creating a
   * position in the same place at the same time get different strings (see `Noise`). When they don't fit whole a
   * `CollisionRiskError` is returned, with the valid position.
   */
  start(): IPositionResult {
    return this.#system.start();
  }

  /**
   * {@inheritDoc IForger.core}
   *
   * With a `noise` other than `"off"` the position ends with that many random digits, so two clients creating a
   * position in the same place at the same time get different strings (see `Noise`). When they don't fit whole a
   * `CollisionRiskError` is returned, with the valid position.
   */
  core(previous: IPosition | IPositionResult, next: IPosition | IPositionResult): IPositionResult {
    return this.#system.core(previous, next);
  }

  /**
   * {@inheritDoc IForger.next}
   *
   * With a `noise` other than `"off"` the position ends with that many random digits, so two clients creating a
   * position in the same place at the same time get different strings (see `Noise`). When they don't fit whole a
   * `CollisionRiskError` is returned, with the valid position.
   */
  next(reference: IPosition | IPositionResult): IPositionResult {
    return this.#system.next(reference);
  }

  /**
   * {@inheritDoc IForger.previous}
   *
   * With a `noise` other than `"off"` the position ends with that many random digits, so two clients creating a
   * position in the same place at the same time get different strings (see `Noise`). When they don't fit whole a
   * `CollisionRiskError` is returned, with the valid position.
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
