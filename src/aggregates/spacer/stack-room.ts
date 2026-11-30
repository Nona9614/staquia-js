// Number
import create from "../number/create.js";
// Errors
import OverflowError from "../../errors/overflow-error.js";
import ThresholdReachedError from "../../errors/threshold-reached-error.js";
import { IPositionError } from "../../errors/position-error.js";
// Interfaces
import IAlgorithms from "../../interfaces/algorithms.js";
import ICrafter from "../../interfaces/crafter.js";
import IForger from "../../interfaces/forger.js";
import INumberSystem from "../../interfaces/number-system.js";

/**
 * Verifies that `count` positions can be stacked from `start` with `next`, without creating them: the last one is
 * `N` of `start` plus `count - 1`, which must still fit in `ln` digits.
 *
 * @returns The error the last `next` would return when there is no room, otherwise `undefined`.
 */
export default function stackRoom(this: INumberSystem & ICrafter & IAlgorithms & IForger, count: number): IPositionError | undefined {
  const start = this.start();
  if (!start.ok && !(start.error instanceof ThresholdReachedError)) return start.error;
  const n = start.ok ? start.value.n : (start.error as ThresholdReachedError).position.n;
  // `count - 1` as a number of the system
  const offset = create(this.number);
  let remaining = Math.max(count - 1, 0);
  for (let key = 0; remaining > 0; key++) {
    offset.set(key, remaining % this.base);
    offset.upperBound = key;
    remaining = Math.floor(remaining / this.base);
  }
  if (this.add(n, offset).upperBound < this.ln) return undefined;
  // `next` stops at the last value of `N`: every digit is `last`
  const edge = this.forge(this.last.repeat(this.ln));
  return edge.ok ? OverflowError.limit(edge.value, "next") : edge.error;
}
