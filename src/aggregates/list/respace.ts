// Errors
import LexicalError from "../../errors/lexical-error.js";
// Results
import { Err } from "../../result.js";
// Types
import type { IPositionResult } from "../../results/position-result.js";
// Interfaces
import ILinkedItems from "../../interfaces/linked-items.js";
import { Item } from "../../lists/lexical-item.js";
import { SetEntry } from "./set-entry.js";

/** Gives every entry a new position, stacked from the start. */
export default function respace<K, T extends Item<K>>(this: ILinkedItems<K, T>, entries: SetEntry<K, T>[]): Err<LexicalError> | undefined {
  let reference: IPositionResult = this.system.start();
  for (let i = 0; i < entries.length; i++) {
    if (!reference.ok) return new Err(LexicalError.from(reference.error));
    entries[i]!.position = reference.value;
    if (i + 1 < entries.length) reference = this.system.next(reference.value);
  }
  return undefined;
}
