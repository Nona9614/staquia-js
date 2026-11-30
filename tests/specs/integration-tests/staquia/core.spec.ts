// Node JS
import assert from "node:assert";
// Structures
import Spec from "../../../structures/test-spec.js";
// Decorators
import setup from "../../../decorators/setup.decorator.js";
import test from "../../../decorators/test.decorator.js";
import { assert_ok, assert_before, system, narrow } from "./helpers.js";

export default class StaquiaTestsCore extends Spec {
  constructor() {
    super("Staquia: Core", "Integration Test");
  }

  @setup
  init() {}

  @test("Should generate a position strictly between two adjacent positions.", "core")
  staquia_core_between_adjacent() {
    const start = assert_ok(system.start());
    const next = assert_ok(system.next(start));
    const core = assert_ok(system.core(start, next));
    assert_before(start, core);
    assert_before(core, next);
  }

  @test("Should keep the order while narrowing a gap from the right until the threshold.", "core")
  staquia_core_narrow_from_right() {
    narrow("left");
  }

  @test("Should keep the order while narrowing a gap from the left until the threshold.", "core")
  staquia_core_narrow_from_left() {
    narrow("right");
  }

  @test("Should return the error of a failed result passed as an argument.", "core")
  staquia_core_propagates_errors() {
    const start = assert_ok(system.start());
    const failed = system.next(assert_ok(system.forge("zzzz")));
    assert.ok(!failed.ok, "The setup must produce a failed result.");

    const asNext = system.core(start, failed);
    assert.ok(!asNext.ok, "A failed next argument must fail the core.");
    assert.equal(asNext.error, failed.error);

    const asPrevious = system.core(failed, start);
    assert.ok(!asPrevious.ok, "A failed previous argument must fail the core.");
    assert.equal(asPrevious.error, failed.error);
  }

  @test("Should generate the same position regardless of the arguments order.", "core")
  staquia_core_symmetric() {
    const start = assert_ok(system.start());
    const next = assert_ok(system.next(assert_ok(system.next(start))));
    const a = assert_ok(system.core(start, next));
    const b = assert_ok(system.core(next, start));
    assert.equal(a.toString(), b.toString());
  }
}
