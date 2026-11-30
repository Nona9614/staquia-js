// Interfaces
import IDigits from "../../interfaces/digits.js";

/**
 * The `length` getter of a number: the digits between both bounds, `0` for an empty number.
 *
 * A getter can't be assigned like the other aggregates, so it is a property descriptor: mount it on any `IDigits`
 * class with `Object.defineProperty(this.prototype, "length", length)` in a static block.
 */
const length: PropertyDescriptor & ThisType<IDigits> = {
  get(this: IDigits): number {
    return this.isEmpty() ? 0 : this.upperBound - this.lowerBound + 1;
  },
  configurable: true,
};

export default length;
