// Errors
import LexicalError from "../../errors/lexical-error.js";
// Results
import { Err, Ok, Result } from "../../result.js";
// Aggregates
import fill from "./fill.js";
import respace from "./respace.js";
// Interfaces
import ILinkedItems from "../../interfaces/linked-items.js";
import LexicalItem, { Item } from "../../lists/lexical-item.js";
import { SetEntry } from "./set-entry.js";
import { ordering } from "./set-entry.js";

/** Replaces the content with these values, already sorted, and returns the items whose position changed. */
export default function set<K, T extends Item<K>>(this: ILinkedItems<K, T>, list: T[], options?: { untrusted?: boolean }): Result<LexicalItem<K, T>[], LexicalError> {
  const untrusted = options?.untrusted ?? false;

  // Validate the ids before touching the current content
  const ids = new Set<K>();
  for (const value of list) {
    if (value.id === undefined || value.id === null) return new Err(LexicalError.invalidId(value.id));
    if (ids.has(value.id)) return new Err(LexicalError.duplicateId(value.id));
    ids.add(value.id);
  }

  // Forge the positions without creating the items yet, as creating them writes the
  // position back into the values and nothing must change if this method fails
  const entries: SetEntry<K, T>[] = new Array(list.length);
  for (let i = 0; i < list.length; i++) {
    const value = list[i]!;
    const forged = value.position ? this.system.forge(value.position) : undefined;
    const original = forged?.ok ? forged.value : undefined;
    if (!original && !untrusted) {
      const reason = forged && !forged.ok ? forged.error.message : "The position is empty.";
      return new Err(LexicalError.invalidPosition(value.id, value.position, reason));
    }
    entries[i] = { value, original, position: original };
  }

  let ordered: SetEntry<K, T>[];
  if (!untrusted) {
    // Trusted: only verify that the incoming order is valid
    for (let i = 1; i < entries.length; i++) {
      const previous = entries[i - 1]!;
      const current = entries[i]!;
      if (previous.position!.compare(current.position!) !== "less") {
        return new Err(
          LexicalError.notOrdered(i, previous.value.id, previous.position!.toString(), current.value.id, current.position!.toString()),
        );
      }
    }
    ordered = entries;
  } else {
    // Untrusted: sort by position (stable) and leave the entries without position at the end
    const positioned = entries.filter((e) => e.position).sort((a, b) => ordering(a.position!, b.position!));
    const unpositioned = entries.filter((e) => !e.position);
    // Equal positions keep the first one, the others will be given a new position after it
    for (let i = 1, kept = positioned[0]; i < positioned.length; i++) {
      const current = positioned[i]!;
      if (current.position!.compare(kept!.position!) === "equal") current.position = undefined;
      else kept = current;
    }
    ordered = positioned.concat(unpositioned);
    // Fill the missing positions, if there is no room space every position again
    if (!(fill<K, T>).call(this, ordered)) {
      const respaced = (respace<K, T>).call(this, ordered);
      if (respaced) return respaced;
    }
  }

  // Everything is valid, replace the content
  this.items.clear();
  this.first = undefined;
  this.last = undefined;
  this.selected = undefined;

  const affected: LexicalItem<K, T>[] = [];
  let previous: LexicalItem<K, T> | undefined;
  for (const entry of ordered) {
    const item = new LexicalItem<K, T>(entry.value, entry.position!);
    if (!entry.original || entry.original.compare(entry.position!) !== "equal") affected.push(item);

    item.previous = previous?.id;
    if (previous) previous.next = item.id;
    else this.first = item;

    this.items.set(item.id, item);
    previous = item;
  }
  this.last = previous;

  return new Ok(affected);
}
