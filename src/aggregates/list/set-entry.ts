// Interfaces
import IPosition from "../../interfaces/position.js";
import { Item } from "../../lists/lexical-item.js";

/** An incoming value of `set` with its forged position (if valid) and its final position. */
export interface SetEntry<K, T extends Item<K>> {
  value: T;
  original: IPosition | undefined;
  position: IPosition | undefined;
}

/** Converts the ordering of two positions to a number for `Array.prototype.sort`. */
export const ordering = (a: IPosition, b: IPosition) => {
  const order = a.compare(b);
  return order === "less" ? -1 : order === "greater" ? 1 : 0;
};
