// Aggregates
import { _from, core, forge, next, previous, start } from "../aggregates/forger/index.js";
// Interfaces
import IComplexSystem from "../interfaces/complex-system.js";
import IDigits from "../interfaces/digits.js";
import IForger from "../interfaces/forger.js";
import IPosition from "../interfaces/position.js";
// Types
import { IPositionResult } from "../results/position-result.js";

/** The forger of the positions without noise: the forger aggregates on a number system. */
export default class DeterministicForger implements IForger {
  #system!: IComplexSystem;

  /** The number system the positions belong to. */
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
    return start.call(this.#system);
  }

  core(previous: IPosition | IPositionResult, next: IPosition | IPositionResult): IPositionResult {
    return core.call(this.#system, previous, next);
  }

  next(reference: IPosition | IPositionResult): IPositionResult {
    return next.call(this.#system, reference);
  }

  previous(reference: IPosition | IPositionResult): IPositionResult {
    return previous.call(this.#system, reference);
  }
}
