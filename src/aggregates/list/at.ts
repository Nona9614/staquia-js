// Errors
import LexicalError from "../../errors/lexical-error.js";
// Results
import { Err, Ok, Result } from "../../result.js";
// Interfaces
import ILinkedItems from "../../interfaces/linked-items.js";
import LexicalItem, { Item } from "../../lists/lexical-item.js";

/** The item at an index, walking from the first one. */
export default function at<K, T extends Item<K>>(this: ILinkedItems<K, T>, index: number | string | null | undefined): Result<LexicalItem<K, T> | undefined, LexicalError> {
  const v = Number.parseInt(index as any);
  if (Number.isNaN(v) || v < 0) {
    return new Ok(undefined);
  }

  let walker = this.first;
  let currentIndex = 0;

  while (walker !== undefined) {
    if (currentIndex > this.items.size) return new Err(LexicalError.mapOverflow());
    if (currentIndex === v) {
      return new Ok(walker);
    }
    walker = this.items.get(walker.next!);
    currentIndex++;
  }

  return new Ok(undefined);
}
