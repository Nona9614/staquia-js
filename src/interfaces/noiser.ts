// Interfaces
import IDigits from "./digits.js";
import IPosition from "./position.js";
// Types
import type { IPositionResult } from "../results/position-result.js";

/**
 * Internal: the noise of the new positions. The random digits only ever go into `Z`, after the digits of the
 * exact position (`N` and the deterministic part of `Z`), so the positions keep sorting as plain strings.
 */
export default interface INoiser {
  /** `Z` followed by the random digits that fit in `lz` (up to `lr`); the last one is never the zero. */
  pollute(z: IDigits): IDigits;
  /** A stacked position (`start`, `next`, `previous`) with its `Z` replaced by the random digits. */
  jitter(exact: IPositionResult): IPositionResult;
  /** A position between two others that ends with the random digits, `undefined` when not even one fits. */
  jitterBetween(previous: IPosition | IPositionResult, next: IPosition | IPositionResult): IPositionResult | undefined;
  /** Whether the random digits can't fit whole after this position: its length is above `ln + lu`. */
  isCollisionRisk(position: IPosition): boolean;
}
