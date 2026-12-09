// Results
import { Ok } from "./results/ok.js";
import { Err } from "./results/err.js";
// Interfaces
import type IOk from "./interfaces/ok.js";
import type IErr from "./interfaces/err.js";

/**
 * The outcome of an operation that can fail: a success with a `value`, or a failure with an `error`.
 *
 * The library never throws: every function that can fail returns a `Result`. Check `ok` first,
 * then TypeScript lets you read `value` or `error`.
 *
 * Where a failure can only be a bug in your code (a configuration written by hand, a position you just
 * created), `expect(message)` returns the value or throws an `Error` with your message and the error as its
 * `cause`. `unwrap()` throws the error itself, without saying why it was not expected: keep it for scripts
 * and tests, and handle the errors in an app.
 *
 * `Ok` and `Err` have the same helpers, named like Rust's, so they work on a `Result` without checking `ok`:
 * `map` and `mapErr` change the value or the error, `andThen` chains an operation that can fail and `orElse`
 * recovers from an error, `unwrapOr` and `unwrapOrElse` give a fallback instead of throwing, `isOkAnd` and
 * `isErrAnd` test a condition, `inspect` and `inspectErr` read the value or the error and return the same result.
 *
 * `Result` is the shape `IOk | IErr`, not the `Ok` and `Err` classes, which implement it, so it works with the
 * results of an app without converting them:
 *  - `andThen` and `orElse` accept any result with an `ok` property, like the app's own `Ok` and `Err` classes.
 *  - A staquia result fits the `Result` type of an app when that type also describes a shape (interfaces like
 *    `IOk` and `IErr`) rather than the app's classes: a class with private fields only accepts its own instances.
 *
 * Create results with `new Ok(value)` and `new Err(error)`. Check a result with `ok`, not with `instanceof`: `ok`
 * works on every result, `instanceof Ok` only on the ones created by that same class.
 *
 * @template T - The type of the successful value.
 * @template E - The type of the error.
 *
 * @example
 * import Staquia, { OverflowError } from "staquia";
 *
 * const system = Staquia.create("!", "a", "z", 5, 15, 0.15).expect("a valid system");
 *
 * const result = system.next(system.forge("zzzzz"));
 * if (result.ok) {
 *   console.log(result.value.toString()); // the position
 * } else if (result.error instanceof OverflowError) {
 *   console.log(result.error.message); // explains that "zzzzz" is already the last value of N
 * }
 */
export type Result<T, E> = IOk<T> | IErr<E>;

export { Ok, Err };
export type { IOk, IErr };
