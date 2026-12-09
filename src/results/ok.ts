// Interfaces
import type IOk from "../interfaces/ok.js";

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
export class Ok<T> implements IOk<T> {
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

  /** {@inheritDoc IOk.expect} */
  expect(message: string): T {
    void message;
    return this.#value;
  }

  /** {@inheritDoc IOk.unwrap} */
  unwrap(): T {
    return this.#value;
  }

  /** {@inheritDoc IOk.unwrapOr} */
  unwrapOr<U>(fallback: U): T | U {
    void fallback;
    return this.#value;
  }

  /** {@inheritDoc IOk.unwrapOrElse} */
  unwrapOrElse<U>(fn: (error: never) => U): T | U {
    void fn;
    return this.#value;
  }

  /** {@inheritDoc IOk.map} */
  map<U>(fn: (value: T) => U): Ok<U> {
    return new Ok(fn(this.#value));
  }

  /** {@inheritDoc IOk.mapErr} */
  mapErr<F>(fn: (error: never) => F): Ok<T> {
    void fn;
    return this;
  }

  /** {@inheritDoc IOk.andThen} */
  andThen<R extends { readonly ok: boolean }>(fn: (value: T) => R): R {
    return fn(this.#value);
  }

  /** {@inheritDoc IOk.orElse} */
  orElse<R extends { readonly ok: boolean }>(fn: (error: never) => R): Ok<T> {
    void fn;
    return this;
  }

  /** {@inheritDoc IOk.isOkAnd} */
  isOkAnd(fn: (value: T) => boolean): boolean {
    return fn(this.#value);
  }

  /** {@inheritDoc IOk.isErrAnd} */
  isErrAnd(fn: (error: never) => boolean): false {
    void fn;
    return false;
  }

  /** {@inheritDoc IOk.inspect} */
  inspect(fn: (value: T) => void): this {
    fn(this.#value);
    return this;
  }

  /** {@inheritDoc IOk.inspectErr} */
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
