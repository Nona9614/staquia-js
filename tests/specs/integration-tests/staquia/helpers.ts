/** The helpers shared by the Staquia specs. */
// Node JS
import assert from "node:assert";
// Structures
import Staquia from "../../../../src/entities/staquia.js";
// Errors
import ThresholdReachedError from "../../../../src/errors/threshold-reached-error.js";
import OverflowError from "../../../../src/errors/overflow-error.js";
import SystemMismatchError from "../../../../src/errors/system-mismatch-error.js";
import InvalidCharacterError from "../../../../src/errors/invalid-character-error.js";
// Types
import type { IPositionResult } from "../../../../src/results/position-result.js";
// Interfaces
import IPosition from "../../../../src/interfaces/position.js";

/** Unwraps a successful position result or throws the contained error. */
export const assert_ok = (result: IPositionResult): IPosition => {
  if (!result.ok) throw result.error;
  return result.value;
};

/**
 * Verifies that `left` is strictly before `right` both as strings (what a database sorts)
 * and through `compare` (what the library uses internally).
 */
export const assert_before = (left: IPosition, right: IPosition) => {
  const l = left.toString();
  const r = right.toString();
  assert.ok(l < r, `The position string '${l}' must sort before '${r}'.`);
  assert.equal(left.compare(right), "less", `The position '${l}' must compare as less than '${r}'.`);
  assert.equal(right.compare(left), "greater", `The position '${r}' must compare as greater than '${l}'.`);
};

/**
 * Integration tests of the public `Staquia` API.
 *
 * The library contract is that positions sorted as plain strings keep the same order
 * as the list, so every generated position must respect the string order and `compare`.
 */

export const system = Staquia.create("!", "a", "z", 4, 12, 0.15).unwrap();

/** Asserts that forging the string fails at the given index with an `InvalidCharacterError`. */
export function assert_invalid(string: string, index: number) {
  const result = system.forge(string);
  if (result.ok) assert.fail(`forge('${string}') must fail but returned '${result.value}'.`);
  assert.ok(result.error instanceof InvalidCharacterError, `forge('${string}') must fail with an 'InvalidCharacterError' but got '${result.error}'.`);
  assert.equal(result.error.string, string);
  assert.equal(result.error.index, index, `forge('${string}') must fail at the index ${index}.`);
}

/** Asserts that the result is an overflow error, never a wrapped position. */
export function assert_overflow(result: IPositionResult, label: string) {
  if (result.ok) assert.fail(`${label} must fail with an overflow but returned '${result.value}'.`);
  assert.ok(result.error instanceof OverflowError, `${label} must fail with an 'OverflowError' but got '${result.error}'.`);
}

/**
 * Keeps inserting into the same gap, narrowing it from one side, until the system refuses
 * because the threshold or overflow is reached. Every generated position must be strictly
 * between its bounds, and the system must fail with an error instead of a wrong position.
 */
export function narrow(side: "left" | "right") {
  let left = assert_ok(system.start());
  let right = assert_ok(system.next(left));
  for (let i = 0; i < 500; i++) {
    const result = system.core(left, right);
    if (!result.ok) {
      assert.ok(
        result.error instanceof ThresholdReachedError || result.error instanceof OverflowError,
        `Expected a threshold or overflow error but got '${result.error}'.`,
      );
      assert.ok(i > 0, "The system must allow at least one insertion between adjacent positions.");
      return;
    }
    assert_before(left, result.value);
    assert_before(result.value, right);
    if (side === "left") right = result.value;
    else left = result.value;
  }
  assert.fail("The gap was narrowed 500 times without reaching the threshold.");
}

/** Verifies that the system positions use only its characters and round-trip through `forge`. */
export function assert_system(system: Staquia, characters: RegExp, label: string) {
  const start = assert_ok(system.start());
  const samples = [start, assert_ok(system.next(start)), assert_ok(system.core(start, assert_ok(system.next(start))))];
  for (const position of samples) {
    const string = position.toString();
    assert.match(string, characters, `${label}: the position '${string}' uses characters from another system.`);
    const forged = assert_ok(system.forge(string));
    assert.equal(forged.toString(), string, `${label}: '${string}' does not round-trip.`);
    assert.equal(forged.compare(position), "equal", `${label}: '${string}' does not round-trip.`);
  }
}

/** Asserts that the result failed because of a position from another system. */
export function assert_mismatch(result: IPositionResult, label: string) {
  if (result.ok) assert.fail(`${label} must fail with a system mismatch but returned '${result.value}'.`);
  assert.ok(result.error instanceof SystemMismatchError, `${label} must fail with a 'SystemMismatchError' but got '${result.error}'.`);
}
