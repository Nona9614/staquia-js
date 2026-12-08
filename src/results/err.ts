// Result
import type { Ok } from "./ok.js";

/**
 * A failed `Result`, with its `error`.
 *
 * Every helper has the same name on `Ok`, so it can be called on a `Result` without checking `ok` first:
 * on an `Err` the helpers that read the error run, the ones that read the value return the result as it is.
 *
 * @template E - The type of the error.
 *
 * @example
 * import { Err } from "staquia";
 *
 * const result = new Err(new Error("Something failed"));
 * console.log(result.ok, result.error.message); // false "Something failed"
 */
export class Err<E> {
  #error: E;

  /** Indicates that the result represents a failure. */
  get ok(): false {
    return false;
  }

  /** The error object or payload contained within this result. */
  get error() {
    return this.#error;
  }

  /**
   * Creates an instance of an Err result.
   *
   * @param error - The error payload to wrap.
   */
  constructor(error: E) {
    this.#error = error;
  }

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
  expect(message: string): never {
    const error = this.#error;
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`${message}: ${detail}`, { cause: error });
  }

  /**
   * Throws the error itself, without saying why it was not expected.
   *
   * A last resort for scripts and tests: in an app prefer checking `ok` and handling the error, or `expect`
   * with the reason the operation can't fail.
   */
  unwrap(): never {
    throw this.#error;
  }

  /**
   * Returns `fallback`, without throwing. On an `Ok` it returns the value.
   *
   * @param fallback The value to use instead of the error.
   */
  unwrapOr<U>(fallback: U): U {
    return fallback;
  }

  /**
   * Returns what `fn` makes from the error, without throwing. On an `Ok` it returns the value.
   *
   * @param fn Makes the value to use from the error.
   */
  unwrapOrElse<U>(fn: (error: E) => U): U {
    return fn(this.#error);
  }

  /**
   * Returns the same `Err`. On an `Ok` it changes the value with `fn`.
   *
   * @param fn Makes the new value from the value.
   */
  map<U>(fn: (value: never) => U): Err<E> {
    void fn;
    return this;
  }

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
  mapErr<F>(fn: (error: E) => F): Err<F> {
    return new Err(fn(this.#error));
  }

  /**
   * Returns the same `Err` and `fn` is not called. On an `Ok` it returns the result of `fn` called with the
   * value.
   *
   * @param fn The next operation, called with the value.
   */
  andThen<R extends Ok<unknown> | Err<unknown>>(fn: (value: never) => R): Err<E> {
    void fn;
    return this;
  }

  /**
   * Returns the result of `fn` called with the error: recovers with another operation that can fail. On an
   * `Ok` it returns the same value.
   *
   * @param fn The operation that recovers from the error.
   *
   * @example
   * import Staquia from "staquia";
   *
   * const system = Staquia.create("!", "a", "z", 0, 15, 0.15).orElse(() => Staquia.alphabet({ noise: "off" }));
   */
  orElse<R extends Ok<unknown> | Err<unknown>>(fn: (error: E) => R): R {
    return fn(this.#error);
  }

  /**
   * Whether the result is an `Ok` and `fn` returns `true` for its value: always `false` on an `Err`.
   *
   * @param fn The condition on the value.
   */
  isOkAnd(fn: (value: never) => boolean): false {
    void fn;
    return false;
  }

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
  isErrAnd(fn: (error: E) => boolean): boolean {
    return fn(this.#error);
  }

  /**
   * Returns the same result. On an `Ok` it calls `fn` with the value first, for example to log it.
   *
   * @param fn Reads the value.
   */
  inspect(fn: (value: never) => void): this {
    void fn;
    return this;
  }

  /**
   * Calls `fn` with the error, for example to log it, and returns the same result. On an `Ok` `fn` is not
   * called.
   *
   * @param fn Reads the error.
   */
  inspectErr(fn: (error: E) => void): this {
    fn(this.#error);
    return this;
  }

  /**
   * Returns a string representation of the contained error.
   */
  toString() {
    return this.#error!.toString();
  }
}
