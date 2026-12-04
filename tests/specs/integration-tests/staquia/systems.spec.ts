// Node JS
import assert from "node:assert";
// Structures
import Spec from "../../../structures/test-spec.js";
import Staquia from "../../../../src/entities/staquia.js";
// Errors
import ThresholdReachedError from "../../../../src/errors/threshold-reached-error.js";
import OverflowError from "../../../../src/errors/overflow-error.js";
// Entities
import Position from "../../../../src/entities/position.js";
// Decorators
import setup from "../../../decorators/setup.decorator.js";
import test from "../../../decorators/test.decorator.js";
// Interfaces
import IPosition from "../../../../src/interfaces/position.js";
import { assert_ok, system, assert_system, assert_mismatch } from "./helpers.js";

export default class StaquiaTestsSystems extends Spec {
  constructor() {
    super("Staquia: Systems and sync checks", "Integration Test");
  }

  @setup
  init() {}

  @test("Should print each system positions with its own characters.", "systems")
  staquia_systems_independent() {
    const alphabet = Staquia.create("!", "a", "z", 4, 12, 0.15).unwrap();
    const digits = Staquia.create("#", "0", "9", 4, 12, 0.15).unwrap();
    const before = assert_ok(alphabet.start()).toString();

    assert_system(alphabet, /^[!a-z]+$/, "alphabet");
    assert_system(digits, /^[#0-9]+$/, "digits");

    Staquia.create("#", "A", "Z", 3, 8, 0.15).unwrap();
    Staquia.default();
    assert_system(alphabet, /^[!a-z]+$/, "alphabet");
    assert_system(digits, /^[#0-9]+$/, "digits");
    assert.equal(assert_ok(alphabet.start()).toString(), before);
  }

  @test("Should keep printing an existing position the same after creating other systems.", "systems")
  staquia_systems_existing_position() {
    const alphabet = Staquia.create("!", "a", "z", 4, 12, 0.15).unwrap();
    const position = assert_ok(alphabet.forge("abcd"));
    Staquia.default();
    assert.equal(position.toString(), "abcd!");
    assert.equal(`${position}`, "abcd!");
  }

  @test("Should not modify the shared Position class.", "systems")
  staquia_systems_base_untouched() {
    Staquia.create("!", "a", "z", 4, 12, 0.15).unwrap();
    assert.ok(!Object.prototype.hasOwnProperty.call(Position.prototype, "toString"), "Position.prototype must not own a toString.");
  }

  @test("Should create positions that are instances of Position.", "systems")
  staquia_systems_instance_of() {
    const position = assert_ok(system.start());
    assert.ok(position instanceof Position);
    assert.equal(position.constructor.name, "Position");
    assert.ok(!Object.keys(position).includes("toString"), "toString must not be an own enumerable field.");
  }

  @test("Should support a custom position class shared by many systems without modifying it.", "systems")
  staquia_systems_custom_position() {
    class CustomPosition extends Position {
      custom() {
        return "custom";
      }
    }
    const alphabet = Staquia.create("!", "a", "z", 4, 12, 0.15, { position: CustomPosition }).unwrap();
    const digits = Staquia.create("#", "0", "9", 4, 12, 0.15, { position: CustomPosition }).unwrap();

    assert_system(alphabet, /^[!a-z]+$/, "alphabet");
    assert_system(digits, /^[#0-9]+$/, "digits");

    const position = assert_ok(alphabet.start());
    assert.ok(position instanceof CustomPosition);
    assert.ok(position instanceof Position);
    assert.equal((position as CustomPosition).custom(), "custom");
    assert.equal(position.constructor.name, "CustomPosition");
    assert.ok(!Object.prototype.hasOwnProperty.call(CustomPosition.prototype, "toString"), "The custom class must not be modified.");
  }

  @test("Should accept positions from another system with the same configuration.", "systems")
  staquia_systems_same_configuration() {
    const first = Staquia.create("!", "a", "z", 4, 12, 0.15).unwrap();
    const second = Staquia.create("!", "a", "z", 4, 12, 0.15).unwrap();
    const start = assert_ok(first.start());
    assert.equal(assert_ok(second.next(start)).toString(), "mmmn!");
    assert.equal(assert_ok(second.previous(start)).toString(), "mmml!");
    assert_ok(second.core(start, assert_ok(second.next(start))));
    assert_ok(Staquia.default().next(assert_ok(Staquia.default().start())));
  }

  @test("Should reject positions from a system with a different configuration.", "systems")
  staquia_systems_mismatch() {
    const alphabet = Staquia.create("!", "a", "z", 4, 12, 0.15).unwrap();
    const digits = Staquia.create("#", "0", "9", 4, 12, 0.15).unwrap();
    const longer = Staquia.create("!", "a", "z", 5, 12, 0.15).unwrap();
    const own = assert_ok(alphabet.start());
    const foreign = assert_ok(digits.start());

    assert_mismatch(alphabet.next(foreign), "next");
    assert_mismatch(alphabet.previous(foreign), "previous");
    assert_mismatch(alphabet.core(own, foreign), "core(own, foreign)");
    assert_mismatch(alphabet.core(foreign, own), "core(foreign, own)");
    // The same characters with a different `n` length give the digits another meaning
    assert_mismatch(longer.next(own), "next with a different n length");
  }

  @test("Should agree with the errors returned by forge at every length boundary.", "sync checks")
  staquia_sync_checks_agree_with_errors() {
    // ln = 4, lz = 12 → lmax = 16, fϰ = 0.15 → lϰ = 14
    for (const length of [13, 14, 15, 16, 17]) {
      const string = "mmmm" + "a".repeat(length - 4);
      const result = system.forge(string);
      const position = result.ok ? result.value : (result.error as { position: IPosition }).position;
      const overflow = !result.ok && result.error instanceof OverflowError;
      const threshold = overflow || (!result.ok && result.error instanceof ThresholdReachedError);
      assert.equal(system.hasOverflow(position), overflow, `hasOverflow with the length ${length}.`);
      assert.equal(system.isThresholdReached(position), threshold, `isThresholdReached with the length ${length}.`);
    }
  }

  @test("Should not consider a position with the max length an overflow.", "sync checks")
  staquia_sync_checks_max_length() {
    const result = system.forge("mmmm" + "a".repeat(12));
    assert.ok(!result.ok && result.error instanceof ThresholdReachedError, "A position with the length lmax only reaches the threshold.");
    assert.equal(system.hasOverflow(result.error.position), false);
    assert.equal(system.isThresholdReached(result.error.position), true);
  }

  @test("Should measure the length like the functions that create the positions.", "sync checks")
  staquia_sync_checks_measure_like_creation() {
    // lmax = 6 and lϰ = 6: "mmmmm!" is created as 5 digits, the zero that completes it doesn't count
    const tight = Staquia.create("!", "a", "z", 5, 1, 0).unwrap();
    const start = tight.start();
    assert.ok(start.ok, "The start position is created without a threshold error.");
    assert.equal(start.value.toString(), "mmmmm!");
    assert.equal(tight.isThresholdReached(start.value), false);
    assert.equal(tight.hasOverflow(start.value), false);

    // lϰ = 3: "ab" has 2 characters, below the threshold
    const half = Staquia.create("!", "a", "z", 5, 1, 0.5).unwrap();
    const short = half.forge("ab");
    assert.ok(short.ok, "The short string is forged without a threshold error.");
    assert.equal(short.value.toString(), "ab!!!!");
    assert.equal(half.isThresholdReached(short.value), false);

    // The start position (5 digits) reaches it, and the check agrees with the error
    const reached = half.start();
    assert.ok(!reached.ok && reached.error instanceof ThresholdReachedError, "The start position reaches the threshold.");
    assert.equal(half.isThresholdReached(reached.error.position), true);
  }
}
