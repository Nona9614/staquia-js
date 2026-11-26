// Entities
import NumberSystem from "./number-system.js";
// Types
import { IPositionResult } from "../results/position-result.js";
// Interfaces
import IComplexSystem from "../interfaces/complex-system.js";
import ICrafter from "../interfaces/crafter.js";
import IDigits from "../interfaces/digits.js";
import IPosition from "../interfaces/position.js";
import IForger from "../interfaces/forger.js";
import IStaquiaOptions, { IPresetOptions } from "../interfaces/options.js";
import IOverflowVerifier from "../interfaces/overflow-verifier.js";
// Implementations
import Digits from "./digits.js";
import Position from "./position.js";
// Errors
import OverflowError from "../errors/overflow-error.js";
import CollisionRiskError from "../errors/collision-risk-error.js";
import ThresholdReachedError from "../errors/threshold-reached-error.js";
import isForeign from "../aggregates/forger/is-foreign.js";
import { IPositionError } from "../errors/position-error.js";
// Results
import { Err } from "../result.js";
// Unions
import Noise, { noiseDigits } from "../unions/noise.js";

/**
 * The key of the system without noise, used by `LexicalList` to space positions again (`rebalance`, `sort`, `set`,
 * `repair`), which never need random digits. It is not exported by the package, so it is not part of the public API.
 *
 * @hidden
 */
export const exact = Symbol("staquia.exact");

/**
 * The key of the internal spread used by `LexicalList.repair`. It is not exported by the package, so it is not
 * part of the public API.
 *
 * @hidden
 */
export const spread = Symbol("staquia.spread");

/** The characters of `Staquia.ascii()`: `!` as the zero and printable ASCII from `#` to `~` without `'`, `\` and `` ` ``. */
const ASCII = "!#$%&()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqrstuvwxyz{|}~";
/** The characters of `Staquia.urlSafe()`: the URL safe base64 characters sorted by their code, `-` as the zero. */
const URL_SAFE = "-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz";
/** The characters of `Staquia.base36()`: `0` as the zero, the digits and the lowercase letters. */
const BASE36 = "0123456789abcdefghijklmnopqrstuvwxyz";

/**
 * The key of the internal room check used by `LexicalList` to sort all or nothing. It is not exported by the
 * package, so it is not part of the public API.
 *
 * @hidden
 */
export const stackRoom = Symbol("staquia.stackRoom");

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
export default class Staquia implements IForger, IOverflowVerifier {
  #system!: IComplexSystem;
  #noise: Noise = "off";
  #random: () => number = Math.random;

  /**
   * Creates the default number system, ready for production: the zero `!`, the digits from
   * `\u00B0` (°) to `\u04B1` (ұ), a base `1027` system, with `ln = 5`, `lz = 15` and `fϰ = 0.15`.
   *
   * @example
   * import Staquia from "staquia";
   *
   * const system = Staquia.default();
   * // The same as
   * const same = Staquia.create("!", "\u00B0", "\u04B1", 5, 15, 0.15);
   *
   * const start = system.start();
   * if (start.ok) console.log(start.value.toString()); // "ʰʰʰʰʰ!"
   *
   * @returns The default `Staquia` system.
   *
   * @remarks
   * Try other settings for your project in the Setup App of the
   * [documentation](https://nona9614.github.io/staquia-js/#view=setup&lang=javascript).
   */
  static default(options?: IPresetOptions) {
    return Staquia.create("!", "\u00B0", "\u04B1", options?.ln ?? 5, options?.lz ?? 15, options?.fϰ ?? 0.15, options);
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
   * if (start.ok) console.log(start.value.toString()); // "mmmmm!"
   */
  static alphabet(options?: IPresetOptions) {
    return Staquia.create("!", "a", "z", options?.ln ?? 5, options?.lz ?? 15, options?.fϰ ?? 0.15, options);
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
   * if (start.ok) console.log(start.value.toString()); // "PPPPP!"
   */
  static ascii(options?: IPresetOptions) {
    return Staquia.fromCharacters(ASCII, options?.ln ?? 5, options?.lz ?? 15, options?.fϰ ?? 0.15, options);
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
   * if (start.ok) console.log(start.value.toString()); // "VVVVV-"
   */
  static urlSafe(options?: IPresetOptions) {
    return Staquia.fromCharacters(URL_SAFE, options?.ln ?? 5, options?.lz ?? 15, options?.fϰ ?? 0.15, options);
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
   * if (start.ok) console.log(start.value.toString()); // "iiiii0"
   */
  static base36(options?: IPresetOptions) {
    return Staquia.fromCharacters(BASE36, options?.ln ?? 5, options?.lz ?? 15, options?.fϰ ?? 0.15, options);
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
    const staquia = new Staquia();
    const crafter: ICrafter = { number: options?.number ?? Digits, position: options?.position ?? Position };
    staquia.#system = NumberSystem.create(crafter, "", "", "", ln, lz, fϰ, characters);
    staquia.#noise = options?.noise ?? "off";
    staquia.#random = options?.random ?? Math.random;
    return staquia;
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
    const staquia = new Staquia();
    const crafter: ICrafter = { number: options?.number ?? Digits, position: options?.position ?? Position };
    staquia.#system = NumberSystem.create(crafter, zero, first, last, ln, lz, fϰ);
    staquia.#noise = options?.noise ?? "off";
    staquia.#random = options?.random ?? Math.random;
    return staquia;
  }

  /** {@inheritDoc IForger.from} */
  from(number: IDigits): IPositionResult {
    return this.#system.from(number);
  }

  /** {@inheritDoc IForger.forge} */
  forge(string: string): IPositionResult {
    return this.#system.forge(string);
  }

  /** How many random digits end every new position, see `Noise`. */
  get noise(): Noise {
    return this.#noise;
  }

  /**
   * {@inheritDoc IForger.start}
   *
   * With a `noise` other than `"off"` the position ends with that many random digits, so two clients creating a
   * position in the same place at the same time get different strings (see `Noise`). When they don't fit whole a
   * `CollisionRiskError` is returned, with the valid position.
   */
  start(): IPositionResult {
    return this.#stack(this.#system.start());
  }

  /**
   * {@inheritDoc IForger.core}
   *
   * With a `noise` other than `"off"` the position ends with that many random digits, so two clients creating a
   * position in the same place at the same time get different strings (see `Noise`). When they don't fit whole a
   * `CollisionRiskError` is returned, with the valid position.
   */
  core(previous: IPosition | IPositionResult, next: IPosition | IPositionResult): IPositionResult {
    return this.#core(previous, next);
  }

  /**
   * {@inheritDoc IForger.next}
   *
   * With a `noise` other than `"off"` the position ends with that many random digits, so two clients creating a
   * position in the same place at the same time get different strings (see `Noise`). When they don't fit whole a
   * `CollisionRiskError` is returned, with the valid position.
   */
  next(reference: IPosition | IPositionResult): IPositionResult {
    return this.#stack(this.#system.next(reference));
  }

  /**
   * {@inheritDoc IForger.previous}
   *
   * With a `noise` other than `"off"` the position ends with that many random digits, so two clients creating a
   * position in the same place at the same time get different strings (see `Noise`). When they don't fit whole a
   * `CollisionRiskError` is returned, with the valid position.
   */
  previous(reference: IPosition | IPositionResult): IPositionResult {
    return this.#stack(this.#system.previous(reference));
  }

  /**
   * The system without noise.
   *
   * @hidden
   */
  get [exact](): IComplexSystem {
    return this.#system;
  }

  /**
   * `count` random digits: the last one is never the zero, so the position never ends with it (a position and the
   * same one ending with zeroes are different strings but equal positions).
   */
  #randomDigits(count: number): number[] {
    const base = this.#system.base;
    const digits: number[] = [];
    for (let k = 0; k < count; k++) {
      const last = k + 1 === count;
      const choices = last ? base - 1 : base;
      // `x * choices` can round up to `choices` when `x` is very close to 1
      const digit = Math.min(Math.floor(this.#random() * choices), choices - 1);
      digits.push(digit + (last ? 1 : 0));
    }
    return digits;
  }

  /**
   * The position with these digits and the random ones. When they don't fit whole in `ln + lz`, as many as fit,
   * returned inside a `CollisionRiskError`.
   */
  #withNoise(digits: number[]): IPositionResult {
    const system = this.#system;
    const wanted = noiseDigits(this.#noise);
    const random = Math.min(wanted, Math.max(system.lmax - digits.length, 0));
    const all = [...digits, ...this.#randomDigits(random)];
    const position = system.forge(all.map((digit) => system.getCharacter(digit)).join(""));
    if (random === wanted) return position;
    if (position.ok) return new Err(CollisionRiskError.create(position.value, random));
    if (position.error instanceof ThresholdReachedError) return new Err(CollisionRiskError.create(position.error.position, random));
    return position;
  }

  /** Adds the noise to a stacked position (`start`, `next`, `previous`): its `N` and the random digits. */
  #stack(exact: IPositionResult): IPositionResult {
    if (this.#noise === "off") return exact;
    let position: IPosition;
    if (exact.ok) position = exact.value;
    else if (exact.error instanceof ThresholdReachedError) position = exact.error.position;
    else return exact;
    return this.#withNoise(digitsOf(position).slice(0, this.#system.ln));
  }

  /**
   * A position between two others that ends with the random digits.
   *
   * The deterministic part `U` is the shortest integer of `width` digits (from `ln`) whose whole range of suffixes
   * is between both positions: `U >= previous` and `U + 1 <= next`. So any random digits after it keep the order of
   * the strings (`U` is never the start of `next`). The Rust `core` does the same, digit by digit, so both languages
   * create the same positions with the same random numbers.
   */
  #core(previous: IPosition | IPositionResult, next: IPosition | IPositionResult): IPositionResult {
    const system = this.#system;
    if (this.#noise === "off") return system.core(previous, next);
    let low: IPosition;
    let high: IPosition;
    if ("ok" in previous) {
      if (!previous.ok) return previous;
      low = previous.value;
    } else low = previous;
    if ("ok" in next) {
      if (!next.ok) return next;
      high = next.value;
    } else high = next;
    // Positions of other systems have different digits
    const foreign = isForeign(system, low) ?? isForeign(system, high);
    if (foreign) return foreign;
    if (low.greater(high)) [low, high] = [high, low];

    const l = digitsOf(low);
    const h = digitsOf(high);
    const base = system.base;
    for (let width = system.ln; width < system.lmax; width++) {
      // `width + 1` digits, the most significant first: the first one only holds a carry
      const read = (digits: number[]) => [0, ...Array.from({ length: width }, (_, i) => digits[i] ?? 0)];
      // The smallest `U` not below `previous`, and the first one past the room before `next`
      const first = read(l);
      if (l.slice(width).some((digit) => digit !== 0)) add(first, [1], base);
      const end = read(h);
      if (compareDigits(end, first) <= 0) continue;
      // The middle of `first..end`
      const one = new Array<number>(end.length).fill(0);
      one[one.length - 1] = 1;
      const span = substract(substract(end, first, base), one, base);
      add(first, divide(span, 2, base), base);
      return this.#withNoise(first.slice(1));
    }
    // Not even one random digit fits: the position without noise
    const position = system.core(low, high);
    if (position.ok) return new Err(CollisionRiskError.create(position.value, 0));
    if (position.error instanceof ThresholdReachedError) return new Err(CollisionRiskError.create(position.error.position, 0));
    return position;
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
   * Verifies that `count` positions can be stacked from `start` with `next`, without creating them: the last
   * one is `start + (count - 1)` in `N`, one addition of `ln` digits.
   *
   * @returns The error the last `next` would return when there is no room, otherwise `undefined`.
   * @hidden
   */
  [stackRoom](count: number): IPositionError | undefined {
    const system = this.#system;
    const base = system.base;
    const middle = system.getCode(system.getMiddle());
    let remaining = Math.max(count - 1, 0);
    let carry = 0;
    for (let i = 0; i < system.ln; i++) {
      const digit = middle + (remaining % base) + carry;
      carry = digit >= base ? 1 : 0;
      remaining = Math.floor(remaining / base);
    }
    if (carry === 0 && remaining === 0) return undefined;
    // `next` stops at the last value of `N`: every digit is `last`
    const edge = system.forge(system.last.repeat(system.ln));
    return edge.ok ? OverflowError.limit(edge.value, "next") : edge.error;
  }
  /**
   * Gives `count` positions spread evenly between `left` and `right`, as short as possible but never longer than
   * `ln + 2` digits (nor reaching the threshold).
   *
   * Each length `width` is tried from `ln + 1`: both walls are read as integers of `width` digits (`left`
   * truncated, `right` rounded up), and the gap between them is divided in `count + 1` equal steps. The zeroes at
   * the end of `Z` are removed, keeping one digit. The Rust `spread` does the same, digit by digit, so both
   * languages create the same positions.
   *
   * @returns The positions in order, or `undefined` if they don't fit in that length.
   * @hidden
   */
  [spread](left: IPosition, right: IPosition, count: number): IPosition[] | undefined {
    const system = this.#system;
    const { ln, base } = system;
    const limit = Math.min(ln + 2, system.lϰ - 1, system.lmax);
    const l = digitsOf(left);
    const r = digitsOf(right);
    const divisor = count + 1;
    for (let width = ln + 1; width <= limit; width++) {
      // `width + 1` digits, the most significant first: the first one only holds a carry
      const read = (digits: number[]) => [0, ...Array.from({ length: width }, (_, i) => digits[i] ?? 0)];
      const low = read(l);
      const high = read(r);
      if (r.slice(width).some((digit) => digit !== 0)) add(high, [1], base);
      const gap = substract(high, low, base);
      const step = divide(gap, divisor, base);
      if (step.every((digit) => digit === 0)) continue;
      const current = low;
      const positions: IPosition[] = [];
      for (let k = 0; k < count; k++) {
        add(current, step, base);
        const digits = current.slice(1);
        while (digits.length > ln + 1 && digits[digits.length - 1] === 0) digits.pop();
        const position = system.forge(digits.map((digit) => system.getCharacter(digit)).join(""));
        if (!position.ok) return undefined;
        positions.push(position.value);
      }
      return positions;
    }
    return undefined;
  }
}

/** The digits of a position, the most significant first. */
function digitsOf(position: IPosition): number[] {
  const number = position.digits();
  const digits: number[] = [];
  for (let i = number.upperBound; i >= number.lowerBound; i--) digits.push(number.get(i));
  return digits;
}

/** Compares two digit vectors of the same length. */
function compareDigits(a: number[], b: number[]): number {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i]! - b[i]!;
  return 0;
}

/** `number += other`, both with the most significant digit first and `other` aligned to the right. */
function add(number: number[], other: number[], base: number) {
  let carry = 0;
  const offset = number.length - other.length;
  for (let i = number.length - 1; i >= 0; i--) {
    const digit = number[i]! + (i >= offset ? other[i - offset]! : 0) + carry;
    number[i] = digit % base;
    carry = Math.floor(digit / base);
  }
}

/** `high - low` for `high >= low`, both of the same length. */
function substract(high: number[], low: number[], base: number): number[] {
  const result = new Array<number>(high.length).fill(0);
  let borrow = 0;
  for (let i = high.length - 1; i >= 0; i--) {
    const subtrahend = low[i]! + borrow;
    if (high[i]! >= subtrahend) {
      result[i] = high[i]! - subtrahend;
      borrow = 0;
    } else {
      result[i] = high[i]! + base - subtrahend;
      borrow = 1;
    }
  }
  return result;
}

/** `number / divisor`, rounded down. */
function divide(number: number[], divisor: number, base: number): number[] {
  let remainder = 0;
  return number.map((digit) => {
    const value = remainder * base + digit;
    remainder = value % divisor;
    return Math.floor(value / divisor);
  });
}
