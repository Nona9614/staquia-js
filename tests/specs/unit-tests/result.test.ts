// Node JS
import assert from "node:assert";
// Results
import { Ok, Err } from "../../../src/result.js";
import type { Result } from "../../../src/result.js";
// Structures
import Staquia from "../../../src/entities/staquia.js";
import Spec from "../../structures/test-spec.js";
// Errors
import CreateError from "../../../src/errors/create-error.js";
// Decorators
import test from "../../decorators/test.decorator.js";

const ok: Result<number, string> = new Ok(2);
const err: Result<number, string> = new Err("failed");

/** Fails the test if it is called: the helpers that read the other side must not call their function. */
const never = (): never => {
  throw new Error("called on the wrong side");
};

class ResultTestHelpers extends Spec {
  constructor() {
    super("result: helpers", "Unit Test");
  }

  @test("map changes the value of an Ok and keeps an Err", "map")
  map() {
    assert.equal(ok.map((value) => value * 10).unwrap(), 20);
    const mapped = err.map(never);
    assert.ok(!mapped.ok);
    assert.equal(mapped.error, "failed");
  }

  @test("mapErr changes the error of an Err and keeps an Ok", "map")
  map_err() {
    const changed = err.mapErr((error) => error.length);
    assert.ok(!changed.ok);
    assert.equal(changed.error, 6);
    assert.equal(ok.mapErr(never).unwrap(), 2);
  }

  @test("andThen chains an operation on an Ok and stops at an Err", "chain")
  and_then() {
    assert.equal(ok.andThen((value) => new Ok(value + 1)).unwrap(), 3);
    assert.equal(ok.andThen(() => new Err("second")).ok, false);
    const stopped = err.andThen(never);
    assert.ok(!stopped.ok);
    assert.equal(stopped.error, "failed");
  }

  @test("orElse recovers from an Err and keeps an Ok", "chain")
  or_else() {
    assert.equal(err.orElse((error) => new Ok(error.length)).unwrap(), 6);
    assert.equal(err.orElse(() => new Err("again")).ok, false);
    assert.equal(ok.orElse(never).unwrap(), 2);
  }

  @test("unwrapOr and unwrapOrElse return the value or the fallback without throwing", "unwrap")
  unwrap_or() {
    assert.equal(ok.unwrapOr(0), 2);
    assert.equal(err.unwrapOr(0), 0);
    assert.equal(ok.unwrapOrElse(never), 2);
    assert.equal(err.unwrapOrElse((error) => error.length), 6);
  }

  @test("isOkAnd and isErrAnd test a condition on their side only", "check")
  is_and() {
    assert.equal(ok.isOkAnd((value) => value === 2), true);
    assert.equal(ok.isOkAnd((value) => value === 3), false);
    assert.equal(err.isOkAnd(never), false);
    assert.equal(err.isErrAnd((error) => error === "failed"), true);
    assert.equal(ok.isErrAnd(never), false);
  }

  @test("inspect and inspectErr read their side and return the same result", "inspect")
  inspect() {
    const seen: unknown[] = [];
    assert.equal(
      ok.inspect((value) => seen.push(value)).inspectErr(never),
      ok,
    );
    assert.equal(
      err.inspect(never).inspectErr((error) => seen.push(error)),
      err,
    );
    assert.deepEqual(seen, [2, "failed"]);
  }

  @test("The helpers chain the library's own results", "library")
  library() {
    const text = Staquia.alphabet({ noise: "off" })
      .andThen((system) => system.start())
      .map((position) => position.toString())
      .unwrapOr("none");
    assert.equal(text, "mmmmm!");

    const invalid = Staquia.create("!", "a", "z", 0, 15, 0.15);
    assert.equal(invalid.isErrAnd((error) => error instanceof CreateError), true);
    const renamed = invalid.mapErr((error) => `settings: ${error.message}`);
    assert.ok(!renamed.ok);
    assert.match(renamed.error, /^settings: /);
    assert.equal(
      invalid.orElse(() => Staquia.alphabet({ noise: "off" })).isOkAnd((system) => system.start().ok),
      true,
    );
  }
}

export default ResultTestHelpers;
