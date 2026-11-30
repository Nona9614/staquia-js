// Interfaces
import IAlgorithms from "../../interfaces/algorithms.js";
import IComposer from "../../interfaces/composer.js";
import ICrafter from "../../interfaces/crafter.js";
import IForger from "../../interfaces/forger.js";
import INumberSystem from "../../interfaces/number-system.js";
import IPosition from "../../interfaces/position.js";

/**
 * `count` positions spread evenly between `left` and `right`, as short as possible but never longer than `ln + 2`
 * digits (nor reaching the threshold).
 *
 * Each `width` is tried from `ln + 1`: `left` is read rounded down and `right` rounded up, and the gap between them
 * is divided in `count + 1` equal steps. The zeroes at the end of `Z` are removed, keeping one digit.
 *
 * @returns The positions in order, or `undefined` if they don't fit in that length.
 */
export default function spread(
  this: INumberSystem & ICrafter & IComposer & IAlgorithms & IForger,
  left: IPosition,
  right: IPosition,
  count: number,
): IPosition[] | undefined {
  const limit = Math.min(this.ln + 2, this.lϰ - 1, this.lmax);
  for (let width = this.ln + 1; width <= limit; width++) {
    const low = this.floor(left, width);
    const high = this.ceil(right, width);
    const step = this.divide(this.substract(high, low), count + 1);
    if (step.isZero()) continue;
    const positions: IPosition[] = [];
    let current = low;
    for (let k = 0; k < count; k++) {
      current = this.add(current, step);
      const number = current.clone();
      // The zeroes at the end of `Z`, keeping one digit
      while (number.upperBound > this.ln && number.isKeyZero(0)) number.shrink(1);
      const position = this.from(number);
      if (!position.ok) return undefined;
      positions.push(position.value);
    }
    return positions;
  }
  return undefined;
}
