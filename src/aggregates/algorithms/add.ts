// Number
import create from "../number/create.js";
// Interfaces
import IDigits from "../../interfaces/digits.js";
import INumberSystem from "../../interfaces/number-system.js";
import ICrafter from "../../interfaces/crafter.js";

/**
 * `left + right` of two integers. The result keeps the length of the longest one (its leading zeroes too), and
 * grows one digit only when the sum carries beyond it.
 */
export default function add(this: INumberSystem & ICrafter, left: IDigits, right: IDigits): IDigits {
  const sum = create(this.number);
  const upperBound = Math.max(left.upperBound, right.upperBound);
  let carry = 0;
  for (let n = 0; n <= upperBound; n++) {
    const digit = left.get(n) + right.get(n) + carry;
    carry = digit >= this.base ? 1 : 0;
    sum.set(n, digit - carry * this.base);
  }
  sum.upperBound = upperBound;
  if (carry) {
    sum.upperBound += 1;
    sum.set(sum.upperBound, carry);
  }
  return sum;
}
