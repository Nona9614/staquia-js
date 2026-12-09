// Node JS
import assert from "node:assert";
// Results
import { Ok, Err } from "../../../src/result.js";
import type { Result, IOk } from "../../../src/result.js";
// Structures
import Staquia from "../../../src/entities/staquia.js";
import LexicalList from "../../../src/lists/lexical-list.js";
import Spec from "../../structures/test-spec.js";
// Mocks
import { AppOk, AppErr, type AppResult, type AppIOk } from "../../mocks/app-result.js";
// Decorators
import test from "../../decorators/test.decorator.js";

/**
 * An app helper typed with the app's own `Result`, like a policy that logs the error: it must accept staquia's
 * results as they are. These tests also fail at compile time (`tsc -p tests`) if the shapes stop matching.
 */
function isOk<T, E>(result: AppResult<T, E>, seen: unknown[]): result is AppIOk<T> {
  return result.inspectErr((error) => seen.push(error)).ok;
}

class ResultTestInterop extends Spec {
  constructor() {
    super("result: interop", "Unit Test");
  }

  @test("A staquia result is an app Result without converting it", "out")
  staquia_to_app() {
    const system = Staquia.alphabet({ noise: "off" }).expect("a valid system");
    const result: AppResult<string, unknown> = system.start().map((position) => position.toString());
    assert.equal(result.ok && result.value, "mmmmm!");

    const list = new LexicalList<number, { id: number; position: string }>(system);
    const missing: AppResult<unknown, unknown> = list.delete(1);
    const seen: unknown[] = [];
    assert.equal(isOk(missing, seen), false);
    assert.equal(seen.length, 1);
  }

  @test("andThen and orElse accept the Result of an app", "in")
  app_to_staquia() {
    const ok: Result<number, string> = new Ok(2);
    const err: Result<number, string> = new Err("failed");

    const chained = ok.andThen((value) => (value > 0 ? new AppOk(value * 10) : new AppErr("negative")));
    assert.ok(chained instanceof AppOk);
    assert.equal(chained.unwrap(), 20);

    const recovered = err.orElse((error) => new AppOk(error.length));
    assert.ok(recovered instanceof AppOk);
    assert.equal(recovered.unwrap(), 6);
  }

  @test("The classes keep instanceof and narrowing", "classes")
  classes() {
    const result: Result<number, string> = new Ok(2);
    const ok: IOk<number> = result.ok ? result : new Ok(0);
    assert.ok(ok instanceof Ok);
    assert.ok(!(ok instanceof Err));
    assert.equal(JSON.stringify(ok), "{}");
  }
}

export default ResultTestInterop;
