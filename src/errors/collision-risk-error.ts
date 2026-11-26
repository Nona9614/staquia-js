// Intefaces
import IPosition from "../interfaces/position.js";

/**
 * The random digits of the noise don't fit whole in `ln + lz`: the position is valid and keeps the order, but with
 * only `random` random digits, so it is more likely to be equal to a position created at the same time by another
 * client. Like `ThresholdReachedError` it is a warning: space the positions again (`LexicalList.repair`).
 *
 * @example
 * import Staquia, { CollisionRiskError } from "staquia";
 *
 * const result = system.core(previous, next);
 * if (!result.ok && result.error instanceof CollisionRiskError) {
 *   console.log(result.error.position.toString(), result.error.random); // still a valid position
 * }
 */
export default class CollisionRiskError extends Error {
  #position: IPosition;
  #random: number;

  get isCollisionRisk(): true {
    return true;
  }

  /** The position, with fewer random digits. */
  get position() {
    return this.#position;
  }

  /** How many random digits the position has. */
  get random() {
    return this.#random;
  }

  constructor(message: string, position: IPosition, random: number) {
    super(message);
    this.#position = position;
    this.#random = random;
  }

  static create(position: IPosition, random: number) {
    const message = `The position "${position.toString()}" only has room for ${random} of its random digits, so it is more likely to collide with a position created at the same time.`;
    return new CollisionRiskError(message, position, random);
  }
}
