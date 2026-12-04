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
export type Result<T, E> = Ok<T> | Err<E>;

/**
 * A successful `Result`, with its `value`.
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
   * Returns a string representation of the contained value.
   */
  toString() {
    return this.#value!.toString();
  }
}

/**
 * A failed `Result`, with its `error`.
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
   * Returns a string representation of the contained error.
   */
  toString() {
    return this.#error!.toString();
  }
}
