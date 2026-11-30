// Errors
import LexicalError from "../../errors/lexical-error.js";
// Results
import { Err, Ok, Result } from "../../result.js";
// Interfaces
import IPosition from "../../interfaces/position.js";
import ILinkedItems from "../../interfaces/linked-items.js";
import { Item } from "../../lists/lexical-item.js";

/** The position before the first item. */
export default function head<K, T extends Item<K>>(this: ILinkedItems<K, T>): Result<IPosition, LexicalError> {
  // Creates the position based on the first stored item
  const item = this.first ? this.system.previous(this.first.position) : this.system.start();
  if (!item.ok) return new Err(LexicalError.from(item.error));
  return new Ok(item.value);
}
