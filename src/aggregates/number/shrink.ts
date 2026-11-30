// Interfaces
import IDigits from "../../interfaces/digits.js";

/**
 * Removes the `size` least significant digits, the opposite of `extend`: the number is divided by `base^size`
 * (rounded down).
 */
export default function shrink(this: IDigits, size: number): void {
  if (size <= 0) return;
  const upperBound = this.upperBound;
  for (let n = this.lowerBound; n <= upperBound - size; n++) {
    this._map.set(n, this.get(n + size));
  }
  for (let n = Math.max(upperBound - size + 1, this.lowerBound); n <= upperBound; n++) {
    this._map.delete(n);
  }
  this.upperBound = Math.max(upperBound - size, this.lowerBound);
}
