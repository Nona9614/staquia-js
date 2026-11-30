// Errors
import LexicalError from "../../errors/lexical-error.js";
// Results
import { Err, Ok, Result } from "../../result.js";
// Interfaces
import ILinkedItems from "../../interfaces/linked-items.js";
import LexicalItem, { Item } from "../../lists/lexical-item.js";

/** Every item in order. */
export default function toArray<K, T extends Item<K>>(this: ILinkedItems<K, T>): Result<LexicalItem<K, T>[], LexicalError> {
  const array: LexicalItem<K, T>[] = new Array(this.items.size);
  let walker = this.first;
  let index = 0;
  while (walker) {
    if (index > this.items.size) return new Err(LexicalError.mapOverflow());
    array[index++] = walker;
    walker = this.items.get(walker.next!);
  }
  return new Ok(array);
}
