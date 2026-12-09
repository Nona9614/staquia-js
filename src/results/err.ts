// Interfaces
import type IErr from "../interfaces/err.js";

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
export class Err<E> implements IErr<E> {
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

  /** {@inheritDoc IErr.expect} */
  expect(message: string): never {
    const error = this.#error;
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`${message}: ${detail}`, { cause: error });
  }

  /** {@inheritDoc IErr.unwrap} */
  unwrap(): never {
    throw this.#error;
  }

  /** {@inheritDoc IErr.unwrapOr} */
  unwrapOr<U>(fallback: U): U {
    return fallback;
  }

  /** {@inheritDoc IErr.unwrapOrElse} */
  unwrapOrElse<U>(fn: (error: E) => U): U {
    return fn(this.#error);
  }

  /** {@inheritDoc IErr.map} */
  map<U>(fn: (value: never) => U): Err<E> {
    void fn;
    return this;
  }

  /** {@inheritDoc IErr.mapErr} */
  mapErr<F>(fn: (error: E) => F): Err<F> {
    return new Err(fn(this.#error));
  }

  /** {@inheritDoc IErr.andThen} */
  andThen<R extends { readonly ok: boolean }>(fn: (value: never) => R): Err<E> {
    void fn;
    return this;
  }

  /** {@inheritDoc IErr.orElse} */
  orElse<R extends { readonly ok: boolean }>(fn: (error: E) => R): R {
    return fn(this.#error);
  }

  /** {@inheritDoc IErr.isOkAnd} */
  isOkAnd(fn: (value: never) => boolean): false {
    void fn;
    return false;
  }

  /** {@inheritDoc IErr.isErrAnd} */
  isErrAnd(fn: (error: E) => boolean): boolean {
    return fn(this.#error);
  }

  /** {@inheritDoc IErr.inspect} */
  inspect(fn: (value: never) => void): this {
    void fn;
    return this;
  }

  /** {@inheritDoc IErr.inspectErr} */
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
