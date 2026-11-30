// Errors
import LexicalError from "../../errors/lexical-error.js";
// Results
import { Err, Ok, Result } from "../../result.js";
// Aggregates
import toArray from "./to-array.js";
// Interfaces
import ILinkedItems from "../../interfaces/linked-items.js";
import LexicalItem, { Item } from "../../lists/lexical-item.js";

/** Sorts the items and stacks their positions from the start, all or nothing. */
export default function sort<K, T extends Item<K>>(this: ILinkedItems<K, T>, compareFn: (a: LexicalItem<K, T>, b: LexicalItem<K, T>) => number): Result<[LexicalItem<K, T>[], LexicalItem<K, T>[]], LexicalError> {
  const affected: LexicalItem<K, T>[] = [];

  const _list = (toArray<K, T>).call(this);
  if (!_list.ok) return _list;
  const list = _list.value;

  if (list.length === 0) return new Ok([affected, list]);
  list.sort(compareFn);

  // All or nothing: verifies the room for every position before changing any item
  const _start = this.system.start();
  if (!_start.ok) return new Err(LexicalError.from(_start.error));
  const room = this.system.stackRoom(list.length);
  if (room) return new Err(LexicalError.from(room));
  let currentPosition = _start.value;

  const first = list[0]!;
  if (first) {
    if (first.position.compare(currentPosition) !== "equal") {
      first.position = currentPosition;
      affected.push(first);
    }
    first.previous = undefined!;
  }
  this.first = first;

  let previous = first;

  // Iterate through the remaining items to update positions and re-link pointers
  for (let i = 1; i < list.length; i++) {
    const item = list[i]!;
    if (!item) continue;

    // Can't fail: the room check verified that every `next` fits
    const next = this.system.next(currentPosition);
    if (!next.ok) return new Err(LexicalError.from(next.error));
    currentPosition = next.value;

    // Check if the position changed before updating and recording
    if (item.position.compare(currentPosition) !== "equal") {
      item.position = currentPosition;
      affected.push(item);
    }

    previous!.next = item.id;
    item.previous = previous!.id;
    previous = item;
  }

  this.last = previous;
  if (this.last) {
    this.last.next = undefined!;
  }

  // Returns the sorted list
  return new Ok([affected, list]);
}
