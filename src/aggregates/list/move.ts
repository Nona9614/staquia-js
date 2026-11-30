// Errors
import LexicalError from "../../errors/lexical-error.js";
// Results
import { Err, Ok, Result } from "../../result.js";
// Types
import type { IPositionResult } from "../../results/position-result.js";
// Aggregates
import unlink from "./unlink.js";
// Interfaces
import ILinkedItems from "../../interfaces/linked-items.js";
import LexicalItem, { Item } from "../../lists/lexical-item.js";

/** Moves an item between two adjacent items, or to an end of the list. */
export default function move<K, T extends Item<K>>(this: ILinkedItems<K, T>, id: K | undefined | null, previousId?: K | undefined | null, nextId?: K | undefined | null): Result<LexicalItem<K, T>, LexicalError> {
  const item = this.items.get(id!);
  if (!item) return new Err(LexicalError.notFound(id));

  // Obtaining the previous and next item, `null` and `undefined` are never stored as keys
  // so a direct lookup with them simply returns `undefined` (no neighbor on that side)
  const previous = this.items.get(previousId!);
  const next = this.items.get(nextId!);
  // An id that was passed but is not in the list is most likely stale, so it must not be ignored
  if (!previous && previousId != null) return new Err(LexicalError.notFound(previousId));
  if (!next && nextId != null) return new Err(LexicalError.notFound(nextId));
  if (!previous && !next) {
    return new Err(new LexicalError(`At least the previous or next item must be provided to move the item (id: ${id}).`, "position"));
  }

  // An item can't be its own neighbor
  if (previous === item || next === item) {
    return new Err(LexicalError.notAdjacent(`The item (id: ${id}) can't be moved next to itself.`));
  }

  // Verify adjacency in O(1) as if the item was already unlinked from its current place:
  // - With both neighbors, `previous` must be followed by `next`.
  // - With only `previous`, it must be the last item (moving to the bottom).
  // - With only `next`, it must be the first item (moving to the top).
  if (previous) {
    const following = previous.next === item.id ? item.next : previous.next;
    if (following !== next?.id) {
      return new Err(
        LexicalError.notAdjacent(
          next
            ? `The previous item (id: ${previousId}) and next item (id: ${nextId}) are not adjacent.`
            : `The previous item (id: ${previousId}) is not the last item, a next item must be provided.`,
        ),
      );
    }
  } else if (next) {
    const preceding = next.previous === item.id ? item.previous : next.previous;
    if (preceding !== undefined) {
      return new Err(LexicalError.notAdjacent(`The next item (id: ${nextId}) is not the first item, a previous item must be provided.`));
    }
  }

  // The item is already in the requested place, nothing to do
  if (item.previous === previous?.id && item.next === next?.id) return new Ok(item);

  // Update position
  let position: IPositionResult;
  if (previous && next) {
    position = this.system.core(previous.position, next.position);
  } else if (previous) {
    position = this.system.next(previous.position);
  } else {
    position = this.system.previous(next!.position);
  }
  if (!position.ok) return new Err(LexicalError.from(position.error));
  item.position = position.value;

  // Unlink item from its current position
  (unlink<K, T>).call(this, item);

  // Wire item into its new position
  item.previous = previous?.id;
  item.next = next?.id;

  if (previous) {
    previous.next = item.id;
  } else {
    this.first = item;
  }

  if (next) {
    next.previous = item.id;
  } else {
    this.last = item;
  }

  return new Ok(item);
}
