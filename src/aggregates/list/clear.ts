// Interfaces
import ILinkedItems from "../../interfaces/linked-items.js";
import { Item } from "../../lists/lexical-item.js";

/** Removes every item. */
export default function clear<K, T extends Item<K>>(this: ILinkedItems<K, T>): void {
  this.first = undefined;
  this.last = undefined;
  this.selected = undefined;
  this.items.clear();
}
