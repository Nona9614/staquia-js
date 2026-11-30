// Results
import result from "../../results/position-result.js";
import { Err } from "../../result.js";
// Errors
import CollisionRiskError from "../../errors/collision-risk-error.js";
import ThresholdReachedError from "../../errors/threshold-reached-error.js";
// Interfaces
import IDigits from "../../interfaces/digits.js";
import INoisySystem from "./system.js";
// Types
import type { IPositionResult } from "../../results/position-result.js";

/**
 * The position with this `N` and this deterministic `Z`, polluted. When the random digits don't fit whole the
 * position is returned inside a `CollisionRiskError`.
 */
export default function assemble(system: INoisySystem, n: IDigits, z: IDigits): IPositionResult {
  const polluted = system.pollute(z);
  const random = polluted.length - z.length;
  const position = result(system, { n, z: polluted, length: system.ln + polluted.length });
  if (random === system.lr) return position;
  if (position.ok) return new Err(CollisionRiskError.create(position.value, random));
  if (position.error instanceof ThresholdReachedError) return new Err(CollisionRiskError.create(position.error.position, random));
  return position;
}
