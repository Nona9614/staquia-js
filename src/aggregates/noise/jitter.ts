// Number
import create from "../number/create.js";
// Errors
import ThresholdReachedError from "../../errors/threshold-reached-error.js";
// Aggregates
import assemble from "./assemble.js";
// Interfaces
import IPosition from "../../interfaces/position.js";
import INoisySystem from "./system.js";
// Types
import type { IPositionResult } from "../../results/position-result.js";

/**
 * Only used by systems with noise: a stacked position (`start`, `next`, `previous`) with its `Z` replaced by the random digits: its `N` doesn't
 * change, and the zero that ends a stacked position becomes the noise.
 *
 * @param exact The position without noise.
 */
export default function jitter(this: INoisySystem, exact: IPositionResult): IPositionResult {
  let position: IPosition;
  if (exact.ok) position = exact.value;
  else if (exact.error instanceof ThresholdReachedError) position = exact.error.position;
  else return exact;
  return assemble(this, position.n.clone(), create(this.number));
}
