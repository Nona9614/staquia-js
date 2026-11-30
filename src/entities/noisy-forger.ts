// Aggregates
import { _from, core, forge, next, previous, start } from "../aggregates/forger/index.js";
import { jitter, jitterBetween } from "../aggregates/noise/index.js";
// Results
import { Err } from "../result.js";
// Errors
import CollisionRiskError from "../errors/collision-risk-error.js";
import ThresholdReachedError from "../errors/threshold-reached-error.js";
// Interfaces
import IComplexSystem from "../interfaces/complex-system.js";
import IDigits from "../interfaces/digits.js";
import IForger from "../interfaces/forger.js";
import IPosition from "../interfaces/position.js";
// Types
import { IPositionResult } from "../results/position-result.js";

/**
 * The forger of the positions with noise: the forger aggregates with the random digits of the noise aggregates at
 * the end of `Z`.
 */
export default class NoisyForger implements IForger {
  #system!: IComplexSystem;

  /** A number system with noise (`lr > 0`). */
  useSystem(system: IComplexSystem) {
    this.#system = system;
    return this;
  }

  from(number: IDigits): IPositionResult {
    return _from.call(this.#system, number);
  }

  forge(string: string): IPositionResult {
    return forge.call(this.#system, string);
  }

  start(): IPositionResult {
    return jitter.call(this.#system, start.call(this.#system));
  }

  core(previous: IPosition | IPositionResult, next: IPosition | IPositionResult): IPositionResult {
    const noisy = jitterBetween.call(this.#system, previous, next);
    if (noisy) return noisy;
    // Not even one random digit fits: the deterministic position, as a collision risk
    const position = core.call(this.#system, previous, next);
    if (position.ok) return new Err(CollisionRiskError.create(position.value, 0));
    if (position.error instanceof ThresholdReachedError) return new Err(CollisionRiskError.create(position.error.position, 0));
    return position;
  }

  next(reference: IPosition | IPositionResult): IPositionResult {
    return jitter.call(this.#system, next.call(this.#system, reference));
  }

  previous(reference: IPosition | IPositionResult): IPositionResult {
    return jitter.call(this.#system, previous.call(this.#system, reference));
  }
}
