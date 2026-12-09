/**
 * The `Result` of an app, written apart from staquia (it doesn't import or extend it): its type is a shape, two
 * interfaces like `IOk` and `IErr`, and its own `Ok` and `Err` classes implement them with private fields.
 * The interfaces list only what the app uses, so staquia's results, which have more, fit them.
 */

export interface AppIOk<T> {
  readonly ok: true;
  readonly value: T;
  unwrap(): T;
  map<U>(fn: (value: T) => U): AppIOk<U>;
  mapErr<F>(fn: (error: never) => F): AppIOk<T>;
  andThen<R extends AppResult<unknown, unknown>>(fn: (value: T) => R): R;
  orElse<R extends AppResult<unknown, unknown>>(fn: (error: never) => R): AppIOk<T>;
  inspectErr(fn: (error: never) => void): this;
}

export interface AppIErr<E> {
  readonly ok: false;
  readonly error: E;
  unwrap(): never;
  map<U>(fn: (value: never) => U): AppIErr<E>;
  mapErr<F>(fn: (error: E) => F): AppIErr<F>;
  andThen<R extends AppResult<unknown, unknown>>(fn: (value: never) => R): AppIErr<E>;
  orElse<R extends AppResult<unknown, unknown>>(fn: (error: E) => R): R;
  inspectErr(fn: (error: E) => void): this;
}

export type AppResult<T, E> = AppIOk<T> | AppIErr<E>;

export class AppOk<T> implements AppIOk<T> {
  #value: T;
  get ok(): true {
    return true;
  }
  get value() {
    return this.#value;
  }
  constructor(value: T) {
    this.#value = value;
  }
  unwrap(): T {
    return this.#value;
  }
  map<U>(fn: (value: T) => U): AppOk<U> {
    return new AppOk(fn(this.#value));
  }
  mapErr<F>(fn: (error: never) => F): AppOk<T> {
    void fn;
    return this;
  }
  andThen<R extends AppResult<unknown, unknown>>(fn: (value: T) => R): R {
    return fn(this.#value);
  }
  orElse<R extends AppResult<unknown, unknown>>(fn: (error: never) => R): AppOk<T> {
    void fn;
    return this;
  }
  inspectErr(fn: (error: never) => void): this {
    void fn;
    return this;
  }
}

export class AppErr<E> implements AppIErr<E> {
  #error: E;
  get ok(): false {
    return false;
  }
  get error() {
    return this.#error;
  }
  constructor(error: E) {
    this.#error = error;
  }
  unwrap(): never {
    throw this.#error;
  }
  map<U>(fn: (value: never) => U): AppErr<E> {
    void fn;
    return this;
  }
  mapErr<F>(fn: (error: E) => F): AppErr<F> {
    return new AppErr(fn(this.#error));
  }
  andThen<R extends AppResult<unknown, unknown>>(fn: (value: never) => R): AppErr<E> {
    void fn;
    return this;
  }
  orElse<R extends AppResult<unknown, unknown>>(fn: (error: E) => R): R {
    return fn(this.#error);
  }
  inspectErr(fn: (error: E) => void): this {
    fn(this.#error);
    return this;
  }
}
