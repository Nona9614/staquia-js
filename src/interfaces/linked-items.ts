// Entities
import type Staquia from "../entities/staquia.js";
// Lists
import type LexicalItem from "../lists/lexical-item.js";
import type { Item } from "../lists/lexical-item.js";

/**
 * The state of a `LexicalList`: its system and its items, linked by their ids. The list aggregates
 * (`aggregates/list`) work on it; a `LexicalList` keeps it private.
 */
export default interface ILinkedItems<K, T extends Item<K>> {
  /** The system that creates the positions. */
  system: Staquia;
  /** Every item by its id. */
  items: Map<K, LexicalItem<K, T>>;
  /** The first item, `undefined` when the list is empty. */
  first: LexicalItem<K, T> | undefined;
  /** The last item, `undefined` when the list is empty. */
  last: LexicalItem<K, T> | undefined;
  /** The selected item, if any. */
  selected: LexicalItem<K, T> | undefined;
}
