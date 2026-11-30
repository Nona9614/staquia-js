/** The asserts shared by the forger specs. */
// Node JS
import assert from "node:assert";
// Types
import type { IPositionResult } from "../../../../src/results/position-result.js";
// Interfaces
import IPosition from "../../../../src/interfaces/position.js";
import { Err } from "../../../../src/result.js";

export const assert_result = (result: IPositionResult): IPosition => {
  if (!result.ok) {
    assert.ok(result.error, "The operation failed but the error object is empty.");
    throw result.error;
  }
  return result.value;
};

export const assert_error = (result: IPositionResult, expected: string, instanceOf: { new (...args: any[]): Error }): IPosition => {
  if (result.ok) throw Error("The position did not return a failure in the result.");
  assert.ok(result.error, "The position returned a failure with an empty error.");
  const err = Object.getPrototypeOf(result).constructor;
  assert.equal(err, Err, `The method throws an error of type '${err?.name}' but a type of 'Err' was expected.`);
  const type = Object.getPrototypeOf(result.error).constructor;
  assert.equal(
    type,
    instanceOf,
    `The position throws an error of type '${type.constructor?.name}' but an error of type '${instanceOf.name}' was expected.`,
  );
  assert.equal(result.error!.message, expected);

  return (result.error as { position: IPosition }).position;
};
