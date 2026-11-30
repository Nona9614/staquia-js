// Number
import create from "../number/create.js";
// Aggregates
import isPosition from "../forger/is-position.js";
import isForeign from "../forger/is-foreign.js";
import assemble from "./assemble.js";
// Interfaces
import IPosition from "../../interfaces/position.js";
import INoisySystem from "./system.js";
// Types
import type { IPositionResult } from "../../results/position-result.js";

/**
 * Only used by systems with noise: a position between two others that ends with the random digits, the noisy
 * `core`, or `undefined` when not even one random digit fits (the forger then uses the exact position).
 *
 * The exact part `U` is the shortest integer of `width` digits (from `ln`) whose suffixes are all between both
 * positions: from the `ceil` of `previous` to the `floor` of `next` (excluded). `U` is the middle of that range, so it is
 * never the start of `next`, and any random digits after it keep the order of the strings.
 */
export default function jitterBetween(
  this: INoisySystem,
  previous: IPosition | IPositionResult,
  next: IPosition | IPositionResult,
): IPositionResult | undefined {
  let low: IPosition;
  let high: IPosition;
  if (isPosition(previous)) low = previous;
  else if (!previous.ok) return previous;
  else low = previous.value;
  if (isPosition(next)) high = next;
  else if (!next.ok) return next;
  else high = next.value;
  // Positions from other systems have different digits
  const foreign = isForeign(this, low) ?? isForeign(this, high);
  if (foreign) return foreign;
  if (low.greater(high)) [low, high] = [high, low];

  // At least one random digit must fit: `width < lmax`
  for (let width = this.ln; width < this.lmax; width++) {
    const first = this.ceil(low, width);
    const end = this.floor(high, width);
    if (!end.greater(first)) continue;
    const middle = this.between(first, end, true);
    // Rounded down when the middle is not exact: still before `end`
    if (middle.lowerBound < 0) {
      middle.remove(-1);
      middle.lowerBound = 0;
    }
    if (middle.upperBound < width - 1) middle.expand(width - 1 - middle.upperBound);
    // `N` is the first `ln` digits, the deterministic `Z` the rest
    const n = middle.clone();
    n.shrink(width - this.ln);
    const z = width > this.ln ? middle.clone() : create(this.number);
    for (let k = 0; width > this.ln && k < this.ln; k++) z.pop();
    return assemble(this, n, z);
  }
  // Not even one random digit fits
  return undefined;
}
