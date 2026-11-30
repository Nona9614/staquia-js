// Number
import create from "../number/create.js";
// Aggregates
import { random } from "./random.js";
// Interfaces
import IDigits from "../../interfaces/digits.js";
import INoisySystem from "./system.js";

/**
 * `Z` followed by the random digits that fit in `lz` (up to `lr`). The last random digit is never the zero, so a
 * position never ends with it: a position and the same one ending with zeroes are different strings but equal
 * positions.
 *
 * @param z The deterministic digits of `Z`, empty for a stacked position.
 */
export default function pollute(this: INoisySystem, z: IDigits): IDigits {
  const count = Math.min(this.lr, Math.max(this.lz - z.length, 0));
  const polluted = z.isEmpty() ? create(this.number) : z.clone();
  if (count === 0) return polluted;
  if (z.isEmpty()) polluted.upperBound = count - 1;
  else polluted.extend(count);
  // From the most significant random digit to the last one
  for (let n = count - 1; n >= 0; n--) {
    const last = n === 0;
    const choices = last ? this.base - 1 : this.base;
    // `random() * choices` can round up to `choices` when `random()` is very close to 1
    const digit = Math.min(Math.floor(random() * choices), choices - 1);
    polluted.set(n, last ? digit + 1 : digit);
  }
  return polluted;
}
