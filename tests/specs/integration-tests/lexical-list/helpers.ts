/** The helpers shared by the Lexical List specs. */
// Node JS
import assert from "node:assert";
// Structures
import Staquia from "../../../../src/entities/staquia.js";
import LexicalList from "../../../../src/lists/lexical-list.js";
// Errors
import LexicalError from "../../../../src/errors/lexical-error.js";
// Results
import { Result } from "../../../../src/result.js";

export interface Item {
  id: number;
  position: string;
}

export type List = LexicalList<number, Item>;

/** Unwraps a successful result or throws the contained error. */
export const assert_ok = <T>(result: Result<T, unknown>): T => {
  if (!result.ok) throw result.error instanceof Error ? result.error : Error(String(result.error));
  return result.value;
};

/** Verifies that a result failed with a `LexicalError` of the expected type. */
export const assert_lexical_error = (result: Result<unknown, unknown>, type: LexicalError["type"]) => {
  if (result.ok) throw Error(`A failure of type '${type}' was expected but the operation succeeded.`);
  assert.ok(result.error instanceof LexicalError, "The error is not an instance of 'LexicalError'.");
  assert.equal(result.error.type, type);
};

/**
 * Verifies the full integrity of the doubly linked list against the expected order of ids:
 * - `size`, `first()` and `last()` match.
 * - Walking forward through `next` yields the expected ids.
 * - Walking backward through `previous` yields the reversed ids.
 * - `toArray()` and `at()` agree with the expected order.
 * - The head has no `previous`, the tail has no `next`.
 * - Positions are strictly increasing and mirrored into the wrapped object.
 */
export const assert_links = (sut: List, ids: number[]) => {
  assert.equal(sut.size, ids.length, "The size of the list does not match.");

  if (ids.length === 0) {
    assert.equal(sut.first(), undefined, "An empty list must not have a first item.");
    assert.equal(sut.last(), undefined, "An empty list must not have a last item.");
    assert.deepEqual(assert_ok(sut.toArray()), []);
    return;
  }

  assert.equal(sut.first()?.id, ids[0], "The first item does not match.");
  assert.equal(sut.last()?.id, ids[ids.length - 1], "The last item does not match.");
  assert.equal(sut.first()?.previous, undefined, "The first item must not have a previous item.");
  assert.equal(sut.last()?.next, undefined, "The last item must not have a next item.");

  // Forward traversal
  const forward: number[] = [];
  let walker = sut.first();
  while (walker && forward.length <= ids.length) {
    forward.push(walker.id);
    walker = walker.next === undefined ? undefined : sut.find(walker.next);
  }
  assert.deepEqual(forward, ids, "Forward traversal does not match.");

  // Backward traversal
  const backward: number[] = [];
  walker = sut.last();
  while (walker && backward.length <= ids.length) {
    backward.push(walker.id);
    walker = walker.previous === undefined ? undefined : sut.find(walker.previous);
  }
  assert.deepEqual(backward, [...ids].reverse(), "Backward traversal does not match.");

  // Array and index access
  const array = assert_ok(sut.toArray());
  assert.deepEqual(
    array.map((i) => i.id),
    ids,
    "The array representation does not match.",
  );
  ids.forEach((id, index) => assert.equal(assert_ok(sut.at(index))?.id, id, `The item at index ${index} does not match.`));

  // Positions must be strictly increasing, both as strings (lexical order) and through `compare`
  for (let i = 1; i < array.length; i++) {
    const left = array[i - 1]!.position.toString();
    const right = array[i]!.position.toString();
    assert.ok(left < right, `The position string '${left}' (id: ${array[i - 1]!.id}) must sort before '${right}' (id: ${array[i]!.id}).`);
    const order = array[i - 1]!.position.compare(array[i]!.position);
    assert.equal(
      order,
      "less",
      `The position '${array[i - 1]!.position}' (id: ${array[i - 1]!.id}) must be less than '${array[i]!.position}' (id: ${array[i]!.id}).`,
    );
  }
};

export const system = Staquia.create("!", "a", "z", 4, 12, 0.15).unwrap();

/** Creates a new list with items pushed using the passed ids. */
export function create(...ids: number[]): List {
  const sut = new LexicalList<number, Item>(system);
  for (const id of ids) assert_ok(sut.push({ id, position: "" }));
  return sut;
}

/** Returns the string representation of the position at the given offset from the start. */
export function position(offset: number): string {
  let position = assert_ok(system.start());
  for (let i = 0; i < offset; i++) position = assert_ok(system.next(position));
  return position.toString();
}

/** Verifies that `head()` is the position right before the first item. */
export function assert_head(sut: List) {
  const first = sut.first()!.position;
  const head = assert_ok(sut.head());
  assert.equal(head.toString(), assert_ok(system.previous(first)).toString(), "The head must be the previous position of the first item.");
  assert.equal(head.compare(first), "less", "The head must be less than the first item.");
  assert.ok(head.toString() < first.toString(), "The head string must sort before the first item.");
}

/** Verifies that `tail()` is the position right after the last item. */
export function assert_tail(sut: List) {
  const last = sut.last()!.position;
  const tail = assert_ok(sut.tail());
  assert.equal(tail.toString(), assert_ok(system.next(last)).toString(), "The tail must be the next position of the last item.");
  assert.equal(last.compare(tail), "less", "The tail must be greater than the last item.");
  assert.ok(last.toString() < tail.toString(), "The tail string must sort after the last item.");
}

/**
 * Pushes new items and moves each one right after the last moved one (starting after `anchor`, before `next`),
 * until that gap is exhausted. Returns the last moved item and the item that didn't fit.
 */
export function exhaust(sut: List, anchor: number, next: number): { previous: number; id: number } {
  let previous = anchor;
  for (let id = 1000; id < 2000; id++) {
    assert_ok(sut.push({ id, position: "" }));
    const result = sut.move(id, previous, next);
    if (!result.ok) {
      assert.equal(result.error.type, "position");
      return { previous, id };
    }
    previous = id;
  }
  throw Error("The gap was never exhausted.");
}
