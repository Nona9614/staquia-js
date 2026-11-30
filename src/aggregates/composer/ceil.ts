// Interfaces
import IAlgorithms from "../../interfaces/algorithms.js";
import IComposer from "../../interfaces/composer.js";
import IDigits from "../../interfaces/digits.js";
import IPosition from "../../interfaces/position.js";

/**
 * A position (`N` followed by `Z`) as an integer of `width` digits, rounded up: its `floor`, plus one when a digit
 * after `width` is not a zero.
 */
export default function ceil(this: IComposer & IAlgorithms, position: IPosition, width: number): IDigits {
  const number = this.floor(position, width);
  const length = position.n.length + position.z.length;
  if (width >= length) return number;
  // The floor scaled back to the whole position: equal when every dropped digit is a zero
  const scaled = number.clone();
  scaled.extend(length - width);
  return scaled.equal(this.raw(position, length - 1)) ? number : this.after(number, false);
}
