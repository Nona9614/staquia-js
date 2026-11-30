// Node JS
import assert from "node:assert";
// Structures
import Spec from "../../../structures/test-spec.js";
// Decorators
import setup from "../../../decorators/setup.decorator.js";
import test from "../../../decorators/test.decorator.js";
import { assert_ok, assert_before, system, assert_invalid } from "./helpers.js";

export default class StaquiaTestsForge extends Spec {
  constructor() {
    super("Staquia: Forge and compare", "Integration Test");
  }

  @setup
  init() {}

  @test("Should pad a 3 character string to the right with zeroes.", "forge")
  staquia_forge_pads_three_characters() {
    assert.equal(assert_ok(system.forge("abc")).toString(), "abc!!");
  }

  @test("Should pad a 2 character string to the right with zeroes.", "forge")
  staquia_forge_pads_two_characters() {
    assert.equal(assert_ok(system.forge("xy")).toString(), "xy!!!");
  }

  @test("Should pad a single character string to the right with zeroes.", "forge")
  staquia_forge_pads_one_character() {
    assert.equal(assert_ok(system.forge("b")).toString(), "b!!!!");
  }

  @test("Should keep the string order of the forged strings.", "forge")
  staquia_forge_keeps_order() {
    const strings = ["abc", "abcs", "b", "bbbb", "mmmm!m", "mmmma", "xy", "zzzz"];
    const positions = strings.map((s) => assert_ok(system.forge(s)));
    for (let i = 1; i < positions.length; i++) assert_before(positions[i - 1]!, positions[i]!);
  }

  @test("Should forge back the same position from its string representation.", "forge")
  staquia_forge_round_trip() {
    const start = assert_ok(system.start());
    const next = assert_ok(system.next(start));
    const samples = [start, next, assert_ok(system.previous(start)), assert_ok(system.core(start, next))];
    for (const position of samples) {
      const forged = assert_ok(system.forge(position.toString()));
      assert.equal(forged.toString(), position.toString());
      assert.equal(forged.compare(position), "equal", `The forged '${forged}' must be equal to '${position}'.`);
    }
  }

  @test("Should reject characters that are not digits of the system.", "forge")
  staquia_forge_rejects_foreign_characters() {
    assert_invalid("¼¼¼¼¿!", 0); // From another system
    assert_invalid("abcD", 3); // Uppercase is below 'a'
    assert_invalid("ab{c", 2); // Right after the last character 'z'
    assert_invalid("mmmm!m😀", 6); // Outside the Basic Multilingual Plane
  }

  @test("Should reject characters between the zero and the first character.", "forge")
  staquia_forge_rejects_gap_characters() {
    // The zero is '!' and the first character is 'a', so '"' to '`' are not digits
    assert_invalid('a"aa', 1);
    assert_invalid("aa`a", 2);
    assert_invalid("aaa0", 3);
  }

  @test("Should accept the zero, the first and the last characters.", "forge")
  staquia_forge_accepts_bounds() {
    assert.equal(assert_ok(system.forge("!azz!a")).toString(), "!azz!a");
  }

  @test("Should compare positions with different z lengths by their string order.", "compare")
  staquia_compare_different_z_lengths() {
    const forge = (s: string) => assert_ok(system.forge(s));
    // A longer `z` must not be considered bigger just for having more digits.
    assert_before(forge("mmmm!m"), forge("mmmma"));
    assert_before(forge("mmmm!"), forge("mmmm!m"));
    assert_before(forge("mmmma"), forge("mmmmaa"));
    assert_before(forge("mmmm!z"), forge("mmmma!"));
  }

  @test("Should consider trailing zeroes as equal positions.", "compare")
  staquia_compare_trailing_zeroes() {
    const left = assert_ok(system.forge("mmmma"));
    const right = assert_ok(system.forge("mmmma!!"));
    assert.equal(left.compare(right), "equal");
  }
}
