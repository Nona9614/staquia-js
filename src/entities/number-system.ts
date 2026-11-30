// Interfaces
import IComplexSystem from "../interfaces/complex-system.js";
import IPosition from "../interfaces/position.js";
import ICrafter from "../interfaces/crafter.js";
import IDigits from "../interfaces/digits.js";
import IForger from "../interfaces/forger.js";
// Types
import { IPositionResult } from "../results/position-result.js";
// Unions
import Noise, { NOISE_OFF } from "../unions/noise.js";
import IStaquiaOptions from "../interfaces/options.js";
// Implementations
import Digits from "./digits.js";
import Position from "./position.js";
import DeterministicForger from "./deterministic-forger.js";
import NoisyForger from "./noisy-forger.js";
// Aggregates
import {
  after,
  before,
  between,
  clean,
  compactNumbers,
  diverge,
  half,
  resolveOverflow,
  substract,
  add,
  divide,
} from "../aggregates/algorithms/index.js";
import { getMiddle, getCharacter, getCode } from "../aggregates/lexicon/index.js";
import { reduce, raw, compose, floor, ceil } from "../aggregates/composer/index.js";
import { pollute, jitter, jitterBetween, isCollisionRisk } from "../aggregates/noise/index.js";
import { noiseDigits } from "../aggregates/noise/levels.js";
import { spread, stackRoom } from "../aggregates/spacer/index.js";
import getStringBuilder from "../aggregates/composer/get-string-builder.js";
import { derive } from "./position.js";

/**
 * Creates a number system using the composition pattern.
 */
class NumberSystem implements IComplexSystem {
  position!: new () => IPosition;
  number!: new () => IDigits;

  zeroUnicodeNumber!: number;
  firstUnicodeNumber!: number;
  lastUnicodeNumber!: number;

  ln!: number;
  lz!: number;
  lmax!: number;
  lϰ!: number;

  zero!: string;
  first!: string;

  last!: string;
  ϰ!: number;

  base!: number;
  set?: string;

  lr: Noise = NOISE_OFF;
  lu!: number;

  /** The forger without noise. */
  #deterministic: IForger = new DeterministicForger().useSystem(this);
  /** The forger with noise. */
  #noisy: IForger = new NoisyForger().useSystem(this);
  /** The forger in use: `#deterministic`, or `#noisy` while the noise is on. */
  #forger: IForger = this.#deterministic;

  useCharacters(zero: string, first: string, last: string) {
    this.zero = zero;
    this.first = first;
    this.last = last;
    this.zeroUnicodeNumber = zero.charCodeAt(0);
    this.firstUnicodeNumber = first.charCodeAt(0);
    this.lastUnicodeNumber = last.charCodeAt(0);
    return this;
  }

  /**
   * @param set The characters when the digits are not a range: the zero followed by every digit, sorted by their
   * code. A set whose digits are consecutive is stored as that range (`zero`, `first` and `last` come from it).
   */
  useSet(set: string) {
    this.zero = set[0]!;
    this.first = set[1]!;
    this.last = set[set.length - 1]!;
    let consecutive = true;
    for (let i = 2; i < set.length; i++) consecutive &&= set.charCodeAt(i) === set.charCodeAt(i - 1) + 1;
    if (!consecutive) this.set = set;
    this.zeroUnicodeNumber = this.zero.charCodeAt(0);
    this.firstUnicodeNumber = this.first.charCodeAt(0);
    this.lastUnicodeNumber = this.last.charCodeAt(0);
    return this;
  }

  useCrafter(crafter: ICrafter) {
    this.number = crafter.number;

    // Each system owns a subclass of the position class, so its string representation
    // is never shared with (or overwritten by) other systems, the signature allows
    // positions to be used by any system with the same configuration
    this.position = derive(
      crafter.position,
      getStringBuilder(
        reduce.bind({
          getCharacter: getCharacter.bind({
            zero: this.zero,
            firstUnicodeNumber: this.firstUnicodeNumber,
            set: this.set,
          }),
        }),
      ),
      // The digits meaning depends on the characters and the fixed `n` length
      JSON.stringify(this.set !== undefined ? [this.set, this.ln] : [this.zero, this.first, this.last, this.ln]),
    );

    return this
  }

  /** The lengths: `ln`, `lz` and the threshold factor, with the lengths derived from them (after the characters). */
  useLengths(n: number, z: number, ϰ: number) {
    this.ϰ = ϰ;
    this.ln = n;
    this.lz = z;
    this.lu = this.lz - this.lr;
    this.lmax = this.ln + this.lz;
    this.lϰ = Math.ceil((1 - ϰ) * this.lmax);
    this.base = this.set !== undefined ? this.set.length : this.lastUnicodeNumber - this.firstUnicodeNumber + 2;
    return this;
  }

  /** Takes `lr` random digits from `lz` for every new position (after `useLengths`). */
  useNoise(noise: Noise) {
    this.lr = noise;
    this.lu = this.lz - noise;
    this.noisy();
    return this;
  }

  //#region Configurable Noise
  noisy() {
    this.#forger = this.lr === NOISE_OFF ? this.#deterministic : this.#noisy;
  }

  deterministic() {
    this.#forger = this.#deterministic;
  }
  //#endregion

  /**
   * Applies the options, after the characters and the lengths: the noise, and the classes (last,
   * the signature of the positions needs the characters and `ln`). Without options, no noise and the default classes.
   */
  useOptions(options?: IStaquiaOptions) {
    this.useNoise(noiseDigits(options?.noise));
    return this.useCrafter({ number: options?.number ?? Digits, position: options?.position ?? Position });
  }

  //#region Algorithms
  add = add;
  divide = divide;
  after = after;
  before = before;
  between = between;
  diverge = diverge;
  clean = clean;
  compactNumbers = compactNumbers;
  half = half;
  substract = substract;
  resolveOverflow = resolveOverflow;
  //#endregion

  //#region Lexicon
  getMiddle = getMiddle;
  getCharacter = getCharacter;
  getCode = getCode;
  //#endregion

  //#region Composer
  compose = compose;
  raw = raw;
  floor = floor;
  ceil = ceil;
  reduce = reduce;
  //#endregion

  //#region Forger
  from(number: IDigits): IPositionResult {
    return this.#forger.from(number);
  }

  forge(string: string): IPositionResult {
    return this.#forger.forge(string);
  }

  start(): IPositionResult {
    return this.#forger.start();
  }

  core(previous: IPosition | IPositionResult, next: IPosition | IPositionResult): IPositionResult {
    return this.#forger.core(previous, next);
  }

  next(reference: IPosition | IPositionResult): IPositionResult {
    return this.#forger.next(reference);
  }

  previous(reference: IPosition | IPositionResult): IPositionResult {
    return this.#forger.previous(reference);
  }
  //#endregion

  //#region Noiser
  pollute = pollute;
  jitter = jitter;
  jitterBetween = jitterBetween;
  isCollisionRisk = isCollisionRisk;
  //#endregion

  //#region Spacer
  spread = spread;
  stackRoom = stackRoom;
  //#endregion
}

export default NumberSystem;
