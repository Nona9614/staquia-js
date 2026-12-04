// Errors
import type LexicalError from "../errors/lexical-error.js";
// Results
import type { Result } from "../result.js";
// Lists
import type LexicalItem from "../lists/lexical-item.js";
import type { Item } from "../lists/lexical-item.js";

/** Spacing many positions of a `LexicalList` at once: loading, sorting, rebalancing and repairing. Never noisy. */
export default interface IListSpacer<K, T extends Item<K>> {
  /**
   * Replaces the content of the list with the passed values.
   *
   * By default the values are **trusted**: they are expected to be already sorted by their
   * position (e.g. loaded with an `ORDER BY position` query), so they are linked in the same
   * order and no position is changed. The order is still verified (one comparison per item),
   * failing with a `"not-ordered"` error if a position is not strictly greater than the previous one,
   * and with a `"position"` error if a position is empty or can't be forged.
   *
   * With `untrusted` the values are sorted by their position and repaired instead of rejected:
   * - Equal positions keep the first one and give new positions to the others, right after it.
   * - Empty or invalid positions are given new positions at the end of the list (in the incoming order).
   * - If there is no room to repair them, every position is spaced again from the start.
   *
   * Nothing is changed (neither the list nor the passed values) when an error is returned.
   * In both modes `null`, `undefined` or repeated ids fail with an `"invalid-id"` or `"duplicate-id"` error.
   *
   * @param list The values to be stored in the list.
   * @param options.untrusted If set, sorts and repairs the positions instead of failing.
   *
   * @example
   * import Staquia, { LexicalList } from "staquia";
   *
   * const list = new LexicalList(Staquia.create("!", "a", "z", 5, 15, 0.15).expect("a valid system"));
   *
   * // Trusted (default): the rows come sorted from the database, e.g. ORDER BY position
   * const loaded = list.set([
   *   { id: 1, position: "mmmmm!" },
   *   { id: 2, position: "mmmmn!" },
   * ]);
   * if (loaded.ok) console.log(loaded.value[0].length); // 0, nothing to save
   *
   * // Untrusted: sorted, and repeated or empty positions repaired
   * const repaired = list.set(
   *   [
   *     { id: 1, position: "ccccc" },
   *     { id: 2, position: "aaaaa" },
   *     { id: 3, position: "aaaaa" }, // repeated
   *     { id: 4, position: "" }, // missing
   *   ],
   *   { untrusted: true },
   * );
   * if (repaired.ok) {
   *   const [affected] = repaired.value;
   *   // Order: 2, 3, 1, 4. Save only the repaired rows:
   *   console.log(affected.map((item) => `${item.id}: ${item.position}`)); // ["3: bbbbb!", "4: ccccd!"]
   * }
   *
   * @returns The items whose position changed (only these need to be saved) and this list.
   */
  set(list: T[], options?: { untrusted?: boolean }): Result<[affected: LexicalItem<K, T>[], list: this], LexicalError>;

  /**
   * Sorts the items with a compare function and spaces every position again from the start position,
   * going `next` one by one.
   *
   * Use it to sort by any criteria. To space the positions again keeping the current order (after a
   * `"position"` error, when the threshold or the overflow was reached) use `rebalance`.
   *
   * It is all or nothing: the room for every position is verified before anything changes, so when the
   * system has no room for every item the error is returned and neither the list nor your objects are
   * changed.
   *
   * @param compareFn Compares two items, like `Array.prototype.sort`: negative if `a` goes first.
   *
   * @example
   * import Staquia, { LexicalList } from "staquia";
   *
   * const list = new LexicalList(Staquia.create("!", "a", "z", 5, 15, 0.15).expect("a valid system"));
   * list.set([{ id: 1, position: "aaaaa" }, { id: 2, position: "bbbbb" }]);
   *
   * // Highest id first
   * const sorted = list.sort((a, b) => b.id - a.id);
   * if (sorted.ok) {
   *   const [affected] = sorted.value;
   *   console.log(affected.map((item) => item.position.toString())); // ["mmmmm!", "mmmmn!"], save these
   * }
   *
   * @returns The items whose position changed (only these need to be saved) and every item in the new order,
   * or a `"position"` error if the system has no room for all of them.
   */
  sort(compareFn: (a: LexicalItem<K, T>, b: LexicalItem<K, T>) => number): Result<[LexicalItem<K, T>[], LexicalItem<K, T>[]], LexicalError>;

  /**
   * Spaces every position again from the start position, keeping the current order: the positions
   * become as short as possible with the most room between them. Use it after a `"position"` error (the
   * threshold or the overflow was reached), then try the operation again.
   *
   * Like `sort`, it is all or nothing: when the system has no room for every item the error is returned
   * and nothing changes.
   *
   * @example
   * import Staquia, { LexicalList } from "staquia";
   *
   * const list = new LexicalList(Staquia.create("!", "a", "z", 5, 15, 0.15).expect("a valid system"));
   * list.set([{ id: 1, position: "aaaaa" }, { id: 2, position: "bbbbb" }]);
   *
   * const rebalanced = list.rebalance();
   * if (rebalanced.ok) {
   *   const [affected] = rebalanced.value;
   *   console.log(affected.map((item) => item.position.toString())); // ["mmmmm!", "mmmmn!"], save these
   * }
   *
   * @returns The items whose position changed (only these need to be saved) and every item in order, or a
   * `"position"` error if the system has no room for all of them.
   */
  rebalance(): Result<[LexicalItem<K, T>[], LexicalItem<K, T>[]], LexicalError>;

  /**
   * Spaces again the positions around an item, keeping the order: a fast `rebalance` that only changes the items
   * near it. Use it when an operation on that item returns a `"position"` error (the threshold or the overflow
   * was reached), then try again.
   *
   * The item and `reach` items on each side of it get new positions spread evenly between the two items around
   * them, which don't change. When they don't fit at a short length (at most two digits longer than `N`), the
   * reach is doubled and it tries again. A window that reaches an end of the list stacks its positions from the
   * other side, and one that covers the whole list is a `rebalance`. It is all or nothing: the positions are
   * computed before anything changes.
   *
   * @example
   * import Staquia, { LexicalList } from "staquia";
   *
   * const list = new LexicalList(Staquia.create("!", "a", "z", 5, 15, 0.15).expect("a valid system"));
   * for (let id = 1; id <= 40; id++) list.push({ id, position: "" });
   *
   * // Moves each new item right after the last moved one, into the same gap: the positions get longer
   * let previous = 10;
   * let id = 41;
   * for (; ; id++) {
   *   list.push({ id, position: "" });
   *   if (!list.move(id, previous, 11).ok) break; // that gap is exhausted
   *   previous = id;
   * }
   *
   * const repaired = list.repair(previous);
   * if (repaired.ok) console.log(repaired.value.length); // 17, only the items near it: save these
   * list.move(id, previous, 11); // fits again
   *
   * @param id The id of the item, usually the one whose operation failed.
   * @param reach How many items to take on each side at first, `LexicalList.DEFAULT_REACH` (8) by default.
   * @returns The items whose position changed (only these need to be saved), or a `"not-found"` error if there
   * is no item with `id`, or a `"position"` error if the system has no room for every item.
   */
  repair(id: K | undefined | null, reach?: number): Result<LexicalItem<K, T>[], LexicalError>;
}
