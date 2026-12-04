// Entities
import Staquia from "../entities/staquia.js";
// Errors
import LexicalError from "../errors/lexical-error.js";
// Results
import { Ok, Result } from "../result.js";
// Aggregates
import {
  at,
  clear,
  deterministic,
  head,
  move,
  push,
  remove,
  repair,
  set,
  sort,
  tail,
  toArray,
  unshift,
} from "../aggregates/list/index.js";
// Interfaces
import IListEditor from "../interfaces/list-editor.js";
import IListReader from "../interfaces/list-reader.js";
import IListSpacer from "../interfaces/list-spacer.js";
import IPosition from "../interfaces/position.js";
import LexicalItem, { Item } from "./lexical-item.js";
import LinkedItems from "./linked-items.js";

/**
 * A list that keeps the order of your objects and their positions in sync, as a doubly linked list.
 *
 * Any object with an `id` (never `null` or `undefined`) and a `position` string can be stored. Every operation
 * updates the `position` field of your objects and tells you which items changed: in the usual case only one,
 * so only one row needs to be saved. Nothing is thrown: the operations return a `Result`, and when one fails
 * neither the list nor your objects are changed.
 *
 * @template K The type of the `id` of the items.
 * @template T The type of the stored objects.
 *
 * @example
 * import Staquia, { LexicalList } from "staquia";
 *
 * interface Task {
 *   id: number;
 *   title: string;
 *   position: string;
 * }
 *
 * const list = new LexicalList<number, Task>(Staquia.create("!", "a", "z", 5, 15, 0.15).expect("a valid system"));
 *
 * const write: Task = { id: 1, title: "Write", position: "" };
 * const review: Task = { id: 2, title: "Review", position: "" };
 * const publish: Task = { id: 3, title: "Publish", position: "" };
 * list.push(write); // "mmmmm!"
 * list.push(review); // "mmmmn!"
 * list.push(publish); // "mmmmo!"
 *
 * // Moves "Publish" between "Write" and "Review": only its position changes
 * const moved = list.move(3, 1, 2);
 * if (moved.ok) console.log(publish.position); // "mmmmmn", save only this task
 */
export default class LexicalList<K, T extends Item<K>> implements IListReader<K, T>, IListEditor<K, T>, IListSpacer<K, T> {
  /** How many items `repair` takes on each side of the item at first. */
  static readonly DEFAULT_REACH = 8;

  /** The state of the list: its system and its linked items, only changed by the list aggregates. */
  #items: LinkedItems<K, T>;

  /** @param system The number system that creates the positions of the items. */
  constructor(system: Staquia) {
    this.#items = new LinkedItems<K, T>().useSystem(system);
  }

  //#region Reader
  get size() {
    return this.#items.items.size;
  }

  selected(): LexicalItem<K, T> | undefined {
    return this.#items.selected;
  }

  select(id: K | undefined | null) {
    this.#items.selected = this.#items.items.get(id!);
  }

  first() {
    return this.#items.first;
  }

  last() {
    return this.#items.last;
  }

  find(id: K | undefined | null): LexicalItem<K, T> | undefined {
    return this.#items.items.get(id!);
  }

  at(index: number | string | null | undefined): Result<LexicalItem<K, T> | undefined, LexicalError> {
    return (at<K, T>).call(this.#items, index);
  }

  toArray(): Result<LexicalItem<K, T>[], LexicalError> {
    return (toArray<K, T>).call(this.#items);
  }
  //#endregion

  //#region Editor
  push(value: T): Result<LexicalItem<K, T>, LexicalError> {
    return (push<K, T>).call(this.#items, value);
  }

  unshift(value: T): Result<LexicalItem<K, T>, LexicalError> {
    return (unshift<K, T>).call(this.#items, value);
  }

  delete(id: K | undefined | null): Result<void, LexicalError> {
    return (remove<K, T>).call(this.#items, id);
  }

  move(id: K | undefined | null, previousId?: K | undefined | null, nextId?: K | undefined | null): Result<LexicalItem<K, T>, LexicalError> {
    return (move<K, T>).call(this.#items, id, previousId, nextId);
  }

  head(): Result<IPosition, LexicalError> {
    return (head<K, T>).call(this.#items);
  }

  tail(): Result<IPosition, LexicalError> {
    return (tail<K, T>).call(this.#items);
  }

  clear() {
    (clear<K, T>).call(this.#items);
  }

  destroy() {
    (clear<K, T>).call(this.#items);
    this.#items.items = undefined!;
  }
  //#endregion

  //#region Spacer
  set(list: T[], options?: { untrusted?: boolean }): Result<[affected: LexicalItem<K, T>[], list: this], LexicalError> {
    const items = this.#items;
    const affected = (deterministic<K, T, Result<LexicalItem<K, T>[], LexicalError>>).call(items, () => (set<K, T>).call(items, list, options));
    return affected.ok ? new Ok([affected.value, this]) : affected;
  }

  sort(compareFn: (a: LexicalItem<K, T>, b: LexicalItem<K, T>) => number): Result<[LexicalItem<K, T>[], LexicalItem<K, T>[]], LexicalError> {
    const items = this.#items;
    return (deterministic<K, T, Result<[LexicalItem<K, T>[], LexicalItem<K, T>[]], LexicalError>>).call(items, () => (sort<K, T>).call(items, compareFn));
  }

  rebalance(): Result<[LexicalItem<K, T>[], LexicalItem<K, T>[]], LexicalError> {
    // `Array.prototype.sort` is stable, so equal items keep the current order
    return this.sort(() => 0);
  }

  repair(id: K | undefined | null, reach: number = LexicalList.DEFAULT_REACH): Result<LexicalItem<K, T>[], LexicalError> {
    const items = this.#items;
    return (deterministic<K, T, Result<LexicalItem<K, T>[], LexicalError>>).call(items, () => (repair<K, T>).call(items, id, reach));
  }
  //#endregion
}
