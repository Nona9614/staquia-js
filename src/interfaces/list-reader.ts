// Errors
import type LexicalError from "../errors/lexical-error.js";
// Results
import type { Result } from "../result.js";
// Lists
import type LexicalItem from "../lists/lexical-item.js";
import type { Item } from "../lists/lexical-item.js";

/** Reading a `LexicalList`: its items in order, by id or by index, and the selected one. */
export default interface IListReader<K, T extends Item<K>> {
  /** The number of items in the list. */
  readonly size: number;

  /**
   * Gets the selected item, see `select`. The selection is cleared when the item is deleted,
   * or when the list is cleared or replaced.
   */
  selected(): LexicalItem<K, T> | undefined;

  /**
   * Selects the item with the id, for example the one being dragged or edited.
   * An id that is not in the list clears the selection.
   *
   * @param id The id of the item to select.
   */
  select(id: K | undefined | null): void;

  /** Gets the first item of the list, or `undefined` if it is empty. */
  first(): LexicalItem<K, T> | undefined;

  /** Gets the last item of the list, or `undefined` if it is empty. */
  last(): LexicalItem<K, T> | undefined;

  /**
   * Gets an item by its id. The item exposes its `id`, its `position` and the ids of its `previous` and `next` items.
   *
   * @param id The id of the item.
   * @returns The item, or `undefined` if there is no item with that id.
   */
  find(id: K | undefined | null): LexicalItem<K, T> | undefined;

  /**
   * Gets the item at an index of the list order, walking from the first item.
   *
   * @param index The 0-based index.
   * @returns A result with the item, or with `undefined` if the index is out of bounds or not a number.
   */
  at(index: number | string | null | undefined): Result<LexicalItem<K, T> | undefined, LexicalError>;

  /**
   * Gets every item in the list order.
   *
   * @example
   * import Staquia, { LexicalList } from "staquia";
   *
   * const list = new LexicalList(Staquia.create("!", "a", "z", 5, 15, 0.15).expect("a valid system"));
   * list.push({ id: 1, position: "" });
   * list.unshift({ id: 2, position: "" });
   *
   * const items = list.toArray();
   * if (items.ok) console.log(items.value.map((item) => item.id)); // [2, 1]
   *
   * @returns A result with the items, from the first to the last.
   */
  toArray(): Result<LexicalItem<K, T>[], LexicalError>;
}
