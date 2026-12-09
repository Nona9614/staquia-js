/**
 * A failed `Result`, with its `error`: the shape of `Err`.
 *
 * The library returns its results as `IOk | IErr` (see `Result`), so they fit the `Result` type of an app that
 * describes the same shape, without converting them.
 *
 * Every helper has the same name on `IOk`, so it can be called on a `Result` without checking `ok` first:
 * on an `Err` the helpers that read the error run, the ones that read the value return the result as it is.
 *
 * @template E - The type of the error.
 */
export default interface IErr<E> {
  /** Indicates that the result represents a failure. */
  readonly ok: false;

  /** The error object or payload contained within this result. */
  readonly error: E;

  /**
   * Throws an `Error` with `message`, followed by the message of the error, and the error as its `cause`.
   *
   * @param message Why the result was expected to be `Ok`.
   *
   * @example
   * import Staquia, { CreateError } from "staquia";
   *
   * try {
   *   Staquia.create("!", "a", "z", 0, 15, 0.15).expect("a valid system");
   * } catch (error) {
   *   console.log((error as Error).message); // "a valid system: The lengths must be ln >= 1, ..."
   *   console.log((error as Error).cause instanceof CreateError); // true
   * }
   */
  expect(message: string): never;

  /**
   * Throws the error itself, without saying why it was not expected.
   *
   * A last resort for scripts and tests: in an app prefer checking `ok` and handling the error, or `expect`
   * with the reason the operation can't fail.
   */
  unwrap(): never;

  /**
   * Returns `fallback`, without throwing. On an `Ok` it returns the value.
   *
   * @param fallback The value to use instead of the error.
   */
  unwrapOr<U>(fallback: U): U;

  /**
   * Returns what `fn` makes from the error, without throwing. On an `Ok` it returns the value.
   *
   * @param fn Makes the value to use from the error.
   */
  unwrapOrElse<U>(fn: (error: E) => U): U;

  /**
   * Returns the same `Err`. On an `Ok` it changes the value with `fn`.
   *
   * @param fn Makes the new value from the value.
   */
  map<U>(fn: (value: never) => U): IErr<E>;

  /**
   * Changes the error with `fn` and returns it as a new `Err`, for example to turn it into an error of your app.
   * On an `Ok` it returns the same value.
   *
   * @param fn Makes the new error from the error.
   *
   * @example
   * import Staquia from "staquia";
   *
   * const system = Staquia.create("!", "a", "z", 0, 15, 0.15).mapErr((error) => `settings: ${error.message}`);
   */
  mapErr<F>(fn: (error: E) => F): IErr<F>;

  /**
   * Returns the same `Err` and `fn` is not called. On an `Ok` it returns the result of `fn` called with the
   * value.
   *
   * @param fn The next operation, called with the value.
   */
  andThen<R extends { readonly ok: boolean }>(fn: (value: never) => R): IErr<E>;

  /**
   * Returns the result of `fn` called with the error: recovers with another operation that can fail. On an
   * `Ok` it returns the same value.
   *
   * `fn` may return any result with an `ok` property: the library's, or one of your app.
   *
   * @param fn The operation that recovers from the error.
   *
   * @example
   * import Staquia from "staquia";
   *
   * const system = Staquia.create("!", "a", "z", 0, 15, 0.15).orElse(() => Staquia.alphabet({ noise: "off" }));
   */
  orElse<R extends { readonly ok: boolean }>(fn: (error: E) => R): R;

  /**
   * Whether the result is an `Ok` and `fn` returns `true` for its value: always `false` on an `Err`.
   *
   * @param fn The condition on the value.
   */
  isOkAnd(fn: (value: never) => boolean): false;

  /**
   * Whether the result is an `Err` and `fn` returns `true` for its error.
   *
   * @param fn The condition on the error.
   *
   * @example
   * import { OverflowError } from "staquia";
   *
   * if (result.isErrAnd((error) => error instanceof OverflowError)) repair();
   */
  isErrAnd(fn: (error: E) => boolean): boolean;

  /**
   * Returns the same result. On an `Ok` it calls `fn` with the value first, for example to log it.
   *
   * @param fn Reads the value.
   */
  inspect(fn: (value: never) => void): this;

  /**
   * Calls `fn` with the error, for example to log it, and returns the same result. On an `Ok` `fn` is not
   * called.
   *
   * @param fn Reads the error.
   */
  inspectErr(fn: (error: E) => void): this;
}
