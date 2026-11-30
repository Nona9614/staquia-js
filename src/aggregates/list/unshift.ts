// Errors
import LexicalError from "../../errors/lexical-error.js";
// Results
import { Ok, Result } from "../../result.js";
// Aggregates
import validate from "./validate.js";
import head from "./head.js";
// Interfaces
import ILinkedItems from "../../interfaces/linked-items.js";
import LexicalItem, { Item } from "../../lists/lexical-item.js";

/** Adds a value before the first item. */
export default function unshift<K, T extends Item<K>>(this: ILinkedItems<K, T>, value: T): Result<LexicalItem<K, T>, LexicalError> {
  const invalid = (validate<K, T>).call(this, value);
  if (invalid) return invalid;

  const position = (head<K, T>).call(this);
  if (!position.ok) return position;

  const item = new LexicalItem<K, T>(value, position.value);

  this.items.set(item.id, item);

  // The first item to be added to the list
  if (!this.first || !this.last) {
    this.first = item;
    this.last = item;
  }
  // The item will be added to the start of the list
  else {
    item.next = this.first.id;
    this.first.previous = item.id;
    this.first = item;
  }

  return new Ok(item);
}
