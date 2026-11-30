// Interfaces
import IComposer from "../../interfaces/composer.js";
import IDigits from "../../interfaces/digits.js";
import IPosition from "../../interfaces/position.js";

/**
 * A position (`N` followed by `Z`) as an integer of `width` digits, rounded down: completed with zeroes when it is
 * shorter, and without the digits after `width` when it is longer.
 */
export default function floor(this: IComposer, position: IPosition, width: number): IDigits {
  const length = position.n.length + position.z.length;
  if (width >= length) return this.raw(position, width - 1);
  const number = this.raw(position, length - 1);
  number.shrink(length - width);
  return number;
}
