// Node JS
import assert from "node:assert";
// Structures
import Spec from "../../../structures/test-spec.js";
// Decorators
import setup from "../../../decorators/setup.decorator.js";
import test from "../../../decorators/test.decorator.js";
import { assert_ok, assert_before, system, assert_overflow } from "./helpers.js";

export default class StaquiaTestsStacking extends Spec {
  constructor() {
    super("Staquia: Next, previous and the edges of N", "Integration Test");
  }

  @setup
  init() {}

  @test("Should generate strictly increasing positions with next.", "next & previous")
  staquia_next_sequence() {
    let position = assert_ok(system.start());
    for (let i = 0; i < 200; i++) {
      const next = assert_ok(system.next(position));
      assert_before(position, next);
      position = next;
    }
  }

  @test("Should generate strictly decreasing positions with previous.", "next & previous")
  staquia_previous_sequence() {
    let position = assert_ok(system.start());
    for (let i = 0; i < 200; i++) {
      const previous = assert_ok(system.previous(position));
      assert_before(previous, position);
      position = previous;
    }
  }

  @test("Should return to the same position when going next and then previous.", "next & previous")
  staquia_next_previous_inverse() {
    const start = assert_ok(system.start());
    const back = assert_ok(system.previous(assert_ok(system.next(start))));
    assert.equal(back.compare(start), "equal");
    const forth = assert_ok(system.next(assert_ok(system.previous(start))));
    assert.equal(forth.compare(start), "equal");
  }

  @test("Should keep the leading zeroes of N when going next.", "n edges")
  staquia_next_keeps_leading_zeroes() {
    const next = (s: string) => assert_ok(system.next(assert_ok(system.forge(s)))).toString();
    assert.equal(next("!!!a"), "!!!b!");
    assert.equal(next("!!ab"), "!!ac!");
    assert.equal(next("!!!z"), "!!a!!");
    assert.equal(next("!abc"), "!abd!");
  }

  @test("Should keep the leading zeroes of N when going previous.", "n edges")
  staquia_previous_keeps_leading_zeroes() {
    const previous = (s: string) => assert_ok(system.previous(assert_ok(system.forge(s)))).toString();
    assert.equal(previous("!!ab"), "!!aa!");
    assert.equal(previous("!!a!"), "!!!z!");
    assert.equal(previous("!!!b"), "!!!a!");
    assert.equal(previous("a!!!"), "!zzz!");
  }

  @test("Should reach the last and first values of N without errors.", "n edges")
  staquia_n_reaches_limits() {
    assert.equal(assert_ok(system.next(assert_ok(system.forge("zzzy")))).toString(), "zzzz!");
    assert.equal(assert_ok(system.previous(assert_ok(system.forge("!!!a")))).toString(), "!!!!!");
  }

  @test("Should fail with an overflow when going next from the last value of N.", "n edges")
  staquia_next_overflow() {
    assert_overflow(system.next(assert_ok(system.forge("zzzz"))), "next('zzzz')");
    assert_overflow(system.next(assert_ok(system.forge("zzzzm"))), "next('zzzzm')");
  }

  @test("Should fail with an overflow when going previous from the first value of N.", "n edges")
  staquia_previous_overflow() {
    assert_overflow(system.previous(assert_ok(system.forge("!!!!"))), "previous('!!!!')");
    assert_overflow(system.previous(assert_ok(system.forge("!!!!a"))), "previous('!!!!a')");
  }

  @test("Should never wrap around when walking next until the end of N.", "n edges")
  staquia_next_walk_to_end() {
    let position = assert_ok(system.forge("zzyr"));
    for (let i = 0; i < 100; i++) {
      const result = system.next(position);
      if (!result.ok) {
        assert_overflow(result, `next('${position}')`);
        assert.equal(position.toString(), "zzzz!", "The overflow must happen only at the last value of N.");
        return;
      }
      assert_before(position, result.value);
      position = result.value;
    }
    assert.fail("The end of N was never reached.");
  }

  @test("Should never wrap around when walking previous until the start of N.", "n edges")
  staquia_previous_walk_to_start() {
    let position = assert_ok(system.forge("!!ah"));
    for (let i = 0; i < 100; i++) {
      const result = system.previous(position);
      if (!result.ok) {
        assert_overflow(result, `previous('${position}')`);
        assert.equal(position.toString(), "!!!!!", "The overflow must happen only at the first value of N.");
        return;
      }
      assert_before(result.value, position);
      position = result.value;
    }
    assert.fail("The start of N was never reached.");
  }
}
