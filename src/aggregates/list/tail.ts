// Errors
import LexicalError from "../../errors/lexical-error.js";
// Results
import { Err, Ok, Result } from "../../result.js";
// Interfaces
import IPosition from "../../interfaces/position.js";
import ILinkedItems from "../../interfaces/linked-items.js";
import { Item } from "../../lists/lexical-item.js";

/** The position after the last item. */
export default function tail<K, T extends Item<K>>(this: ILinkedItems<K, T>): Result<IPosition, LexicalError> {
  // Creates the position based on the last stored item
  const item = this.last ? this.system.next(this.last.position) : this.system.start();
  if (!item.ok) return new Err(LexicalError.from(item.error));
  return new Ok(item.value);
}
