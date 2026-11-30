// Number
import create from "../number/create.js";
// Interfaces
import IDigits from "../../interfaces/digits.js";
import INumberSystem from "../../interfaces/number-system.js";
import ICrafter from "../../interfaces/crafter.js";

/** `number / divisor` of an integer by a positive integer, rounded down and without leading zeroes. */
export default function divide(this: INumberSystem & ICrafter, number: IDigits, divisor: number): IDigits {
  const quotient = create(this.number);
  quotient.upperBound = number.upperBound;
  let remainder = 0;
  for (let n = number.upperBound; n >= 0; n--) {
    const value = remainder * this.base + number.get(n);
    remainder = value % divisor;
    quotient.set(n, Math.floor(value / divisor));
  }
  quotient.compact();
  return quotient;
}
