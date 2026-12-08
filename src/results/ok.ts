// Result
import type { Err } from "./err.js";

/**
 * A successful `Result`, with its `value`.
 *
 * Every helper has the same name on `Err`, so it can be called on a `Result` without checking `ok` first:
 * on an `Ok` the helpers that read the value run, the ones that read the error return the result as it is.
 *
 * @template T - The type of the value.
 *
 * @example
 * import { Ok } from "staquia";
 *
 * const result = new Ok(5);
 * console.log(result.ok, result.value); // true 5
 */
export class Ok<T> {
  #value: T;

  /** Indicates that the result is successful. */
  get ok(): true {
    return true;
  }

  /** The successful value contained within this result. */
  get value() {
    return this.#value;
  }

  /**
   * Creates an instance of an Ok result.
   *
   * @param value - The value to wrap, optional if `T` permits `void`/`undefined`.
   */
  constructor(value?: T) {
    this.#value = value!;
  }

  /**
   * Returns the value. On an `Err` it throws an `Error` with `message` and the error as its `cause`, so state
   * why the operation can't fail here: the quick path for what is certain, like a configuration written by hand.
   *
   * @param message Why the result is expected to be `Ok`.
   *
   * @example
   * import Staquia from "staquia";
   *
   * const system = Staquia.create("!", "a", "z", 5, 15, 0.15).expect("a valid system");
   */
  expect(message: string): T {
    void message;
    return this.#value;
  }

  /**
   * Returns the value. On an `Err` it throws the error itself, without saying why it was not expected.
   *
   * A last resort for scripts and tests: in an app prefer checking `ok` and handling the error, or `expect`
   * with the reason the operation can't fail.
   */
  unwrap(): T {
    return this.#value;
  }

  /**
   * Returns the value. On an `Err` it returns `fallback`, without throwing.
   *
   * @param fallback The value to use when the result is an `Err`.
   */
  unwrapOr<U>(fallback: U): T | U {
    void fallback;
    return this.#value;
  }

  /**
   * Returns the value. On an `Err` it returns what `fn` makes from the error, without throwing.
   *
   * @param fn Makes the value to use from the error.
   */
  unwrapOrElse<U>(fn: (error: never) => U): T | U {
    void fn;
    return this.#value;
  }

  /**
   * Changes the value with `fn` and returns it as a new `Ok`. On an `Err` it returns the same error.
   *
   * @param fn Makes the new value from the value.
   *
   * @example
   * import Staquia from "staquia";
   *
   * const system = Staquia.alphabet({ noise: "off" }).expect("a valid system");
   * const text = system.start().map((position) => position.toString()); // Ok("mmmmm!")
   */
  map<U>(fn: (value: T) => U): Ok<U> {
    return new Ok(fn(this.#value));
  }

  /**
   * Returns the same `Ok`. On an `Err` it changes the error with `fn`, for example into an error of your app.
   *
   * @param fn Makes the new error from the error.
   */
  mapErr<F>(fn: (error: never) => F): Ok<T> {
    void fn;
    return this;
  }

  /**
   * Returns the result of `fn` called with the value: chains an operation that can fail too. On an `Err` it
   * returns the same error and `fn` is not called.
   *
   * @param fn The next operation, called with the value.
   *
   * @example
   * import Staquia from "staquia";
   *
   * const system = Staquia.alphabet({ noise: "off" }).expect("a valid system");
   * const second = system.start().andThen((position) => system.next(position)); // Ok("mmmmn!")
   */
  andThen<R extends Ok<unknown> | Err<unknown>>(fn: (value: T) => R): R {
    return fn(this.#value);
  }

  /**
   * Returns the same `Ok`. On an `Err` it returns the result of `fn` called with the error: recovers with
   * another operation that can fail.
   *
   * @param fn The operation that recovers from the error.
   */
  orElse<R extends Ok<unknown> | Err<unknown>>(fn: (error: never) => R): Ok<T> {
    void fn;
    return this;
  }

  /**
   * Whether the result is an `Ok` and `fn` returns `true` for its value.
   *
   * @param fn The condition on the value.
   */
  isOkAnd(fn: (value: T) => boolean): boolean {
    return fn(this.#value);
  }

  /**
   * Whether the result is an `Err` and `fn` returns `true` for its error: always `false` on an `Ok`.
   *
   * @param fn The condition on the error.
   */
  isErrAnd(fn: (error: never) => boolean): false {
    void fn;
    return false;
  }

  /**
   * Calls `fn` with the value, for example to log it, and returns the same result. On an `Err` `fn` is not
   * called.
   *
   * @param fn Reads the value.
   */
  inspect(fn: (value: T) => void): this {
    fn(this.#value);
    return this;
  }

  /**
   * Returns the same result. On an `Err` it calls `fn` with the error first, for example to log it.
   *
   * @param fn Reads the error.
   */
  inspectErr(fn: (error: never) => void): this {
    void fn;
    return this;
  }

  /**
   * Returns a string representation of the contained value.
   */
  toString() {
    return this.#value!.toString();
  }
}
