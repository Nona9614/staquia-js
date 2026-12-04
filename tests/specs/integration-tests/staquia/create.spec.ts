// Node JS
import assert from "node:assert";
// Structures
import Spec from "../../../structures/test-spec.js";
import Staquia from "../../../../src/entities/staquia.js";
// Errors
import CreateError, { type CreateErrorType } from "../../../../src/errors/create-error.js";
// Results
import { Err, Ok, type Result } from "../../../../src/result.js";
// Decorators
import setup from "../../../decorators/setup.decorator.js";
import test from "../../../decorators/test.decorator.js";

/** The error of a configuration that must be rejected, with its type and its message (the same as Rust and Python). */
const assert_create_error = (result: Result<Staquia, CreateError>, type: CreateErrorType, message: string) => {
  assert.ok(!result.ok, `The configuration must be rejected with "${message}".`);
  assert.ok(result.error instanceof CreateError);
  assert.equal(result.error.type, type);
  assert.equal(result.error.message, message);
};

export default class StaquiaTestsCreate extends Spec {
  constructor() {
    super("Staquia: Create errors", "Integration Test");
  }

  @setup
  init() {}

  @test("Should reject the characters of a range that are not zero < first <= last.", "create")
  staquia_create_order() {
    assert_create_error(Staquia.create("a", "!", "z", 5, 15, 0.15), "order", "The characters must be zero < first <= last (got 'a', '!', 'z').");
    assert_create_error(Staquia.create("!", "z", "a", 5, 15, 0.15), "order", "The characters must be zero < first <= last (got '!', 'z', 'a').");
    assert_create_error(Staquia.create("!", "!", "z", 5, 15, 0.15), "order", "The characters must be zero < first <= last (got '!', '!', 'z').");
    // A single digit is a valid range (base 2)
    assert.ok(Staquia.create("!", "a", "a", 5, 15, 0.15).ok);
  }

  @test("Should reject characters above U+FFFF, surrogates and values that are not one character.", "create")
  staquia_create_character() {
    const above = "The character U+1F600 can't be used: use characters up to U+FFFF and leave the surrogates (U+D800 to U+DFFF) out of the range.";
    assert_create_error(Staquia.create("!", "a", "😀", 5, 15, 0.15), "character", above);
    const surrogates = "The character U+E000 can't be used: use characters up to U+FFFF and leave the surrogates (U+D800 to U+DFFF) out of the range.";
    assert_create_error(Staquia.create("!", "a", "", 5, 15, 0.15), "character", surrogates);
    const lone = "The character U+D800 can't be used: use characters up to U+FFFF and leave the surrogates (U+D800 to U+DFFF) out of the range.";
    assert_create_error(Staquia.create("!", "a", "\uD800", 5, 15, 0.15), "character", lone);
    assert_create_error(Staquia.create("!", "ab", "z", 5, 15, 0.15), "character", 'The zero, first and last digits must be single characters (got "ab").');
    assert_create_error(Staquia.create("", "a", "z", 5, 15, 0.15), "character", 'The zero, first and last digits must be single characters (got "").');
  }

  @test("Should reject lengths below 1, not whole, or longer than 32 in total.", "create")
  staquia_create_length() {
    const message = (ln: number, lz: number) => `The lengths must be ln >= 1, lz >= 1 and ln + lz <= 32 (got ln = ${ln}, lz = ${lz}).`;
    for (const [ln, lz] of [[0, 15], [5, 0], [20, 13], [2.5, 15], [5, NaN]] as const) {
      assert_create_error(Staquia.create("!", "a", "z", ln, lz, 0.15), "length", message(ln, lz));
    }
    assert.ok(Staquia.create("!", "a", "z", 12, 20, 0.15).ok);
  }

  @test("Should reject a threshold factor outside 0 to 1.", "create")
  staquia_create_threshold() {
    for (const factor of [1.5, -0.1, NaN]) {
      assert_create_error(Staquia.create("!", "a", "z", 5, 15, factor), "threshold", `The threshold factor must be from 0 to 1 (got ${factor}).`);
    }
    assert.ok(Staquia.create("!", "a", "z", 5, 15, 0).ok);
    assert.ok(Staquia.create("!", "a", "z", 5, 15, 1).ok);
  }

  @test("Should reject a noise that leaves less than 2 digits of lz, or is unknown.", "create")
  staquia_create_noise() {
    const high = "The noise 'high' takes 2 digits of lz, which must leave at least 2 for the order: lz >= 4 (got lz = 3).";
    assert_create_error(Staquia.create("!", "a", "z", 5, 3, 0.15, { noise: "high" }), "noise", high);
    const low = "The noise 'low' takes 1 digits of lz, which must leave at least 2 for the order: lz >= 3 (got lz = 2).";
    assert_create_error(Staquia.create("!", "a", "z", 5, 2, 0.15, { noise: "low" }), "noise", low);
    const unknown = { noise: "loud" } as unknown as { noise: "off" };
    assert_create_error(Staquia.create("!", "a", "z", 5, 15, 0.15, unknown), "noise", `The noise must be 'off', 'low' or 'high' (got "loud").`);
    assert.ok(Staquia.create("!", "a", "z", 5, 4, 0.15, { noise: "high" }).ok);
    assert.ok(Staquia.create("!", "a", "z", 5, 1, 0.15, { noise: "off" }).ok);
  }

  @test("Should reject character sets with too few, unsorted or repeated characters.", "create")
  staquia_create_set() {
    const few = (count: number) => `A character set needs the zero and at least one digit (got ${count} characters).`;
    assert_create_error(Staquia.fromCharacters("", 5, 15, 0.15), "few-characters", few(0));
    assert_create_error(Staquia.fromCharacters("0", 5, 15, 0.15), "few-characters", few(1));
    const unsorted = (index: number) =>
      `The characters of a set must be sorted by their code without repeating any (the character at index ${index} is not greater than the one before it).`;
    assert_create_error(Staquia.fromCharacters("0bca", 5, 15, 0.15), "unsorted", unsorted(3));
    assert_create_error(Staquia.fromCharacters("0bb", 5, 15, 0.15), "unsorted", unsorted(2));
    assert_create_error(Staquia.fromCharacters("b0", 5, 15, 0.15), "unsorted", unsorted(1));
    const above = "The character U+1F600 can't be used: use characters up to U+FFFF and leave the surrogates (U+D800 to U+DFFF) out of the range.";
    assert_create_error(Staquia.fromCharacters("0ab😀", 5, 15, 0.15), "character", above);
    assert_create_error(Staquia.fromCharacters("0bc", 0, 15, 0.15), "length", "The lengths must be ln >= 1, lz >= 1 and ln + lz <= 32 (got ln = 0, lz = 15).");
  }

  @test("Should return the system from a preset without options, and a result with options.", "create")
  staquia_create_presets() {
    for (const preset of [Staquia.default(), Staquia.alphabet(), Staquia.ascii(), Staquia.urlSafe(), Staquia.base36()]) {
      assert.ok(preset instanceof Staquia);
    }
    const valid = Staquia.alphabet({ ln: 6 });
    assert.ok(valid.ok && valid.value instanceof Staquia);
    assert_create_error(Staquia.alphabet({ ln: 0 }), "length", "The lengths must be ln >= 1, lz >= 1 and ln + lz <= 32 (got ln = 0, lz = 20).");
    assert_create_error(Staquia.urlSafe({ fϰ: 1.5 }), "threshold", "The threshold factor must be from 0 to 1 (got 1.5).");
    const high = "The noise 'high' takes 2 digits of lz, which must leave at least 2 for the order: lz >= 4 (got lz = 3).";
    assert_create_error(Staquia.base36({ lz: 3, noise: "high" }), "noise", high);
  }

  @test("Should return the value with expect and unwrap, and throw on an error.", "create")
  staquia_create_expect() {
    assert.equal(new Ok(5).expect("five"), 5);
    assert.equal(new Ok(5).unwrap(), 5);

    const result = Staquia.create("!", "a", "z", 0, 15, 0.15);
    assert.throws(
      () => result.expect("a valid system"),
      (error: Error) =>
        error.message === "a valid system: The lengths must be ln >= 1, lz >= 1 and ln + lz <= 32 (got ln = 0, lz = 15)." &&
        error.cause instanceof CreateError,
    );
    assert.throws(() => result.unwrap(), (error: Error) => error instanceof CreateError && error.type === "length");
    assert.throws(() => new Err("plain").expect("why"), (error: Error) => error.message === "why: plain" && error.cause === "plain");
  }
}
