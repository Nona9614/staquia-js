// Chai
import { expect } from "chai";
// Structures
import Spec from "../../../structures/test-spec.js";
// Mocks
import inject from "../../../inject.js";
// Decorators
import setup from "../../../decorators/setup.decorator.js";
import test from "../../../decorators/test.decorator.js";
// Aggregates
import algorithms from "../../../../src/aggregates/algorithms/index.js";
// Implementations
import AlphabeticalDigits from "../../../mocks/alphabetical-digits.js";
import assert from "node:assert";
import { system, crafter } from "./helpers.js";

class AlgorithmsTestArithmetic extends Spec {
  constructor() {
    super("algorithms: clean, substract, add and divide", "Integration Test");
  }

  @setup
  init() {}

  @test("Should clean the extra 'zz' values", "clean")
  clean_before_yz_value_zlzz_after_zzzy() {
    const yz = AlphabeticalDigits.from("yz");
    const zzzy = AlphabeticalDigits.from("zzzy");
    const zlzz = AlphabeticalDigits.from("zlzz");
    const __zl = "zl";
    const clean = inject(algorithms.clean, system, algorithms, { number: AlphabeticalDigits });

    const result: AlphabeticalDigits = clean(zlzz, yz, zzzy);

    expect(result.lowerBound, '"lowerBound"').to.equal(0);
    expect(result.upperBound, '"upperBound"').to.equal(1);
    expect(result.toString(), '"number"').to.equal(__zl);
  }

  @test("Should clean the extra 'A' values", "clean")
  clean_before_0xaa_value_0xba_after_0xca() {
    const _0xaa = AlphabeticalDigits.from("!xaa");
    const _0xca = AlphabeticalDigits.from("!xca");
    const _0xba = AlphabeticalDigits.from("!xba");
    const __0xb = "!xb";
    const clean = inject(algorithms.clean, system, algorithms, { number: AlphabeticalDigits });

    const result: AlphabeticalDigits = clean(_0xba, _0xaa, _0xca);

    expect(result.lowerBound, '"lowerBound"').to.equal(0);
    expect(result.upperBound, '"upperBound"').to.equal(2);
    expect(result.toString(), '"number"').to.equal(__0xb);
  }

  @test("Should not clean the value as there is no space", "clean")
  clean_before_az_value_azm_after_b0() {
    const az = AlphabeticalDigits.from("az");
    const b0 = AlphabeticalDigits.from("b!");
    const azm = AlphabeticalDigits.from("azm");
    const __azm = "azm";
    const clean = inject(algorithms.clean, system, algorithms, { number: AlphabeticalDigits });

    const result: AlphabeticalDigits = clean(azm, az, b0);

    expect(result.lowerBound, '"lowerBound"').to.equal(0);
    expect(result.upperBound, '"upperBound"').to.equal(2);
    expect(result.toString(), '"number"').to.equal(__azm);
  }

  @test("Should resolve when the left operand is smaller and result in 1", "substract")
  substract_mmmm_from_mmmn() {
    const left = AlphabeticalDigits.from("mmmm");
    const right = AlphabeticalDigits.from("mmmn");
    const substract = inject(algorithms.substract, system, crafter);

    const result = substract(left, right);

    // // Assert
    expect(result.upperBound, '"upperBound"').to.equal(0);
    expect(result.lowerBound, '"lowerBound"').to.equal(0);
    assert.equal(result.isNegative, true);
    expect(result.toString(), '"number"').to.equal("a");
  }

  @test("Should add two numbers carrying between digits", "add")
  add_number_az_and_number_b() {
    const add = inject(algorithms.add, system, crafter);
    const result = add(AlphabeticalDigits.from("az"), AlphabeticalDigits.from("b")) as AlphabeticalDigits;
    expect(result.upperBound, '"upperBound"').to.equal(1);
    expect(result.toString(), '"number"').to.equal("ba");
  }

  @test("Should keep the leading zeroes and grow one digit when the sum carries beyond them", "add")
  add_keeps_the_length() {
    const add = inject(algorithms.add, system, crafter);
    expect((add(AlphabeticalDigits.from("!a"), AlphabeticalDigits.from("a")) as AlphabeticalDigits).toString()).to.equal("!b");
    const carried = add(AlphabeticalDigits.from("z"), AlphabeticalDigits.from("a")) as AlphabeticalDigits;
    expect(carried.upperBound, '"upperBound"').to.equal(1);
    expect(carried.toString(), '"number"').to.equal("a!");
  }

  @test("Should divide a number rounding down", "divide")
  divide_number_ba_by_two() {
    // "ba" is 2 * 27 + 1 = 55, 55 / 2 = 27 ("a!")
    const divide = inject(algorithms.divide, system, crafter);
    expect((divide(AlphabeticalDigits.from("ba"), 2) as AlphabeticalDigits).toString()).to.equal("a!");
  }

  @test("Should divide without leading zeroes", "divide")
  divide_number_az_by_three() {
    // "az" is 27 + 26 = 53, 53 / 3 = 17 ("q")
    const divide = inject(algorithms.divide, system, crafter);
    const result = divide(AlphabeticalDigits.from("az"), 3) as AlphabeticalDigits;
    expect(result.upperBound, '"upperBound"').to.equal(0);
    expect(result.toString(), '"number"').to.equal("q");
  }
}

export default AlgorithmsTestArithmetic;
