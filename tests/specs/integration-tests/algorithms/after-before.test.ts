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
import { system } from "./helpers.js";

class AlgorithmsTestAfterBefore extends Spec {
  constructor() {
    super("algorithms: after and before", "Integration Test");
  }

  @setup
  init() {}

  @test("Should go from 'aaa' to 'aab'", "after")
  after_number_aaa(): void {
    const number = AlphabeticalDigits.from("aaa");
    const round = false;
    const after = inject(algorithms.after, system, algorithms);

    const result: AlphabeticalDigits = after(number, round);

    expect(result.lowerBound).to.equal(0);
    expect(result.upperBound).to.equal(2);
    expect(result.toString()).to.equal("aab");
  }

  @test("Should go (base * n + 1) place after when starts with the last character in set", "after")
  after_number_az() {
    const number = AlphabeticalDigits.from("az");
    const round = false;
    const after = inject(algorithms.after, system, algorithms);

    const result: AlphabeticalDigits = after(number, round);

    expect(result.lowerBound).to.equal(0);
    expect(result.upperBound).to.equal(1);
    expect(result.toString()).to.equal("b!");
  }

  @test("Should resolve multiple overflows", "after")
  after_number_azzz() {
    const number = AlphabeticalDigits.from("azzz");
    const round = false;
    const after = inject(algorithms.after, system, algorithms);

    const result: AlphabeticalDigits = after(number, round);

    expect(result.lowerBound).to.equal(0);
    expect(result.upperBound).to.equal(3);
    expect(result.toString()).to.equal("b!!!");
  }

  @test("Should go one value before", "before")
  before_number_z() {
    const number = AlphabeticalDigits.from("z");
    const round = false;
    const before = inject(algorithms.before, system, algorithms);

    const result: AlphabeticalDigits = before(number, round);

    expect(result.lowerBound).to.equal(0);
    expect(result.upperBound).to.equal(0);
    expect(result.toString()).to.equal("y");
  }

  @test("Should go (base * n - 1) place before when starts with 'zero'", "before")
  before_number_z0() {
    const number = AlphabeticalDigits.from("z!");
    const round = false;
    const before = inject(algorithms.before, system, algorithms);

    const result: AlphabeticalDigits = before(number, round);

    expect(result.lowerBound).to.equal(0);
    expect(result.upperBound).to.equal(1);
    expect(result.toString()).to.equal("yz");
  }
}

export default AlgorithmsTestAfterBefore;
