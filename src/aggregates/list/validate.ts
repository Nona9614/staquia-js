// Errors
import LexicalError from "../../errors/lexical-error.js";
// Results
import { Err } from "../../result.js";
// Interfaces
import ILinkedItems from "../../interfaces/linked-items.js";
import { Item } from "../../lists/lexical-item.js";

/** The error of a value that can't be added: an invalid or a duplicated id. */
export default function validate<K, T extends Item<K>>(this: ILinkedItems<K, T>, value: T): Err<LexicalError> | undefined {
  if (value.id === undefined || value.id === null) return new Err(LexicalError.invalidId(value.id));
  if (this.items.has(value.id)) return new Err(LexicalError.duplicateId(value.id));
  return undefined;
}
