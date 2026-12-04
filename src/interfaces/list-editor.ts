// Errors
import type LexicalError from "../errors/lexical-error.js";
// Results
import type { Result } from "../result.js";
// Interfaces
import type IPosition from "./position.js";
// Lists
import type LexicalItem from "../lists/lexical-item.js";
import type { Item } from "../lists/lexical-item.js";

/** Changing a `LexicalList` one item at a time: adding, deleting and moving, and the positions at its ends. */
export default interface IListEditor<K, T extends Item<K>> {
  /**
   * Adds an object at the end of the list, with the position after the last item (or the start position
   * if the list is empty). Its `position` field is set, so the object itself can be saved.
   *
   * @param value The object to add.
   *
   * @example
   * import Staquia, { LexicalList } from "staquia";
   *
   * const list = new LexicalList(Staquia.create("!", "a", "z", 5, 15, 0.15).expect("a valid system"));
   *
   * const milk = { id: 1, text: "Milk", position: "" };
   * const added = list.push(milk);
   * if (added.ok) console.log(milk.position); // "mmmmm!"
   *
   * // Ids must be unique, and never null or undefined
   * const duplicated = list.push({ id: 1, text: "Milk again", position: "" });
   * if (!duplicated.ok) console.log(duplicated.error.type); // "duplicate-id"
   *
   * @returns The added item (the only one to save), or the error: `"invalid-id"`, `"duplicate-id"`,
   * or `"position"` if there is no room left after the last item.
   */
  push(value: T): Result<LexicalItem<K, T>, LexicalError>;

  /**
   * Adds an object at the start of the list, with the position before the first item (or the start position
   * if the list is empty). Its `position` field is set, so the object itself can be saved.
   *
   * @param value The object to add.
   *
   * @example
   * import Staquia, { LexicalList } from "staquia";
   *
   * const list = new LexicalList(Staquia.create("!", "a", "z", 5, 15, 0.15).expect("a valid system"));
   * list.push({ id: 1, text: "Milk", position: "" }); // "mmmmm!"
   *
   * const bread = { id: 2, text: "Bread", position: "" };
   * const added = list.unshift(bread);
   * if (added.ok) console.log(bread.position); // "mmmml!", before "Milk"
   *
   * @returns The added item (the only one to save), or the error: `"invalid-id"`, `"duplicate-id"`,
   * or `"position"` if there is no room left before the first item.
   */
  unshift(value: T): Result<LexicalItem<K, T>, LexicalError>;

  /**
   * Removes an item. The other positions don't change, so nothing else needs to be saved.
   *
   * @param id The id of the item to remove.
   * @returns An empty success, or a `"not-found"` error.
   */
  delete(id: K | undefined | null): Result<void, LexicalError>;

  /**
   * Moves an item between two neighbors, for example when a drag and drop ends. **Only the moved item gets a new
   * position**: the one between its new neighbors (or the one before the first item, or after the last one).
   *
   * The neighbors are verified in constant time: the move fails with a `"not-adjacent"` error when `previousId` is
   * not immediately followed by `nextId` (ignoring the moved item itself), when only `previousId` is passed but it
   * is not the last item, or when only `nextId` is passed but it is not the first item. Moving an item to the place
   * it already occupies does nothing and keeps its position. `null` and `undefined` mean "no neighbor".
   *
   * When there is no room left between the neighbors (the threshold or the overflow), it fails with a `"position"`
   * error: space the positions again with `sort` and repeat the move.
   *
   * @param id The id of the item to move.
   * @param previousId The id of its new previous item, or `undefined` to move it to the start.
   * @param nextId The id of its new next item, or `undefined` to move it to the end.
   *
   * @example
   * import Staquia, { LexicalList } from "staquia";
   *
   * const list = new LexicalList(Staquia.create("!", "a", "z", 5, 15, 0.15).expect("a valid system"));
   * const milk = { id: 1, position: "" };
   * const meat = { id: 2, position: "" };
   * const bread = { id: 3, position: "" };
   * list.push(milk); // "mmmmm!"
   * list.push(meat); // "mmmmn!"
   * list.push(bread); // "mmmmo!"
   *
   * // Moves the bread between the milk and the meat
   * const moved = list.move(3, 1, 2);
   * if (moved.ok) console.log(bread.position); // "mmmmmn", the only position that changed
   *
   * // Moves the meat to the start
   * list.move(2, undefined, 1);
   *
   * // The neighbors must be next to each other: the order is 2, 1, 3 and "3" is the last item
   * const wrong = list.move(1, 3, 2);
   * if (!wrong.ok) console.log(wrong.error.type); // "not-adjacent"
   *
   * @returns The moved item (the only one to save), or the error: `"not-found"`, `"not-adjacent"` or `"position"`.
   */
  move(id: K | undefined | null, previousId?: K | undefined | null, nextId?: K | undefined | null): Result<LexicalItem<K, T>, LexicalError>;

  /**
   * Gets the position an item would take at the start of the list: the one before the first item,
   * or the start position if the list is empty.
   *
   * @returns The position, or a `"position"` error if there is no room before the first item.
   */
  head(): Result<IPosition, LexicalError>;

  /**
   * Gets the position an item would take at the end of the list: the one after the last item,
   * or the start position if the list is empty.
   *
   * @returns The position, or a `"position"` error if there is no room after the last item.
   */
  tail(): Result<IPosition, LexicalError>;

  /** Removes every item and the selection. Your objects are not changed. */
  clear(): void;

  /** Releases the internal structures. The list can't be used after it. */
  destroy(): void;
}
