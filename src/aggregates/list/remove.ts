// Errors
import LexicalError from "../../errors/lexical-error.js";
// Results
import { Err, Ok, Result } from "../../result.js";
// Aggregates
import unlink from "./unlink.js";
// Interfaces
import ILinkedItems from "../../interfaces/linked-items.js";
import { Item } from "../../lists/lexical-item.js";

/** Deletes an item (`delete` is a keyword, so the aggregate is `remove`). */
export default function remove<K, T extends Item<K>>(this: ILinkedItems<K, T>, id: K | undefined | null): Result<void, LexicalError> {
  const item = this.items.get(id!);
  if (!item) return new Err(LexicalError.notFound(id));

  (unlink<K, T>).call(this, item);
  this.items.delete(id!);
  if (this.selected === item) this.selected = undefined;
  return new Ok();
}
