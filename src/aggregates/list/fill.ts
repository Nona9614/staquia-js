// Types
import type { IPositionResult } from "../../results/position-result.js";
// Interfaces
import IPosition from "../../interfaces/position.js";
import ILinkedItems from "../../interfaces/linked-items.js";
import { Item } from "../../lists/lexical-item.js";
import { SetEntry } from "./set-entry.js";

/** Gives a position to the entries without one, between their neighbors. `false` when there is no room. */
export default function fill<K, T extends Item<K>>(this: ILinkedItems<K, T>, entries: SetEntry<K, T>[]): boolean {
  const system = this.system;

  const bisect = (from: number, to: number, left: IPosition, right: IPosition): boolean => {
    if (from >= to) return true;
    const middle = (from + to) >> 1;
    const core = system.core(left, right);
    if (!core.ok) return false;
    entries[middle]!.position = core.value;
    return bisect(from, middle, left, core.value) && bisect(middle + 1, to, core.value, right);
  };

  let i = 0;
  while (i < entries.length) {
    if (entries[i]!.position) {
      i++;
      continue;
    }
    // The run of entries without position is [i, j)
    let j = i;
    while (j < entries.length && !entries[j]!.position) j++;
    const left = entries[i - 1]?.position;
    const right = entries[j]?.position;

    if (left && right) {
      if (!bisect(i, j, left, right)) return false;
    } else if (right) {
      let reference = right;
      for (let k = j - 1; k >= i; k--) {
        const previous = system.previous(reference);
        if (!previous.ok) return false;
        entries[k]!.position = reference = previous.value;
      }
    } else {
      let reference: IPositionResult = left ? system.next(left) : system.start();
      for (let k = i; k < j; k++) {
        if (!reference.ok) return false;
        entries[k]!.position = reference.value;
        if (k + 1 < j) reference = system.next(reference.value);
      }
    }
    i = j;
  }
  return true;
}
