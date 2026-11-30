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

class AlgorithmsTestBetween extends Spec {
  constructor() {
    super("algorithms: between", "Integration Test");
  }

  @setup
  init() {}

  @test("Should resolve values that may cause overflow after substraction", "between")
  between_number_yz_and_number_za() {
    const yz = AlphabeticalDigits.from("yz");
    const za = AlphabeticalDigits.from("za");
    const z0 = "z!";
    const between = inject(algorithms.between, system, algorithms, { number: AlphabeticalDigits });

    const result: AlphabeticalDigits = between(yz, za, false);

    expect(result.lowerBound, '"lowerBound"').to.equal(0);
    expect(result.upperBound, '"upperBound"').to.equal(1);
    expect(result.toString(), '"number"').to.equal(z0);
  }

  @test("Should resolve hidden leading zero plus values that causes carry on substraction", "between")
  between_number_akz_and_number_abyn() {
    const akz = AlphabeticalDigits.from("akz");
    const abyn = AlphabeticalDigits.from("abyn");
    const _0ort = "!ort";
    const between = inject(algorithms.between, system, algorithms, { number: AlphabeticalDigits });

    const result: AlphabeticalDigits = between(akz, abyn, false);

    expect(result.lowerBound, '"lowerBound"').to.equal(0);
    expect(result.upperBound, '"upperBound"').to.equal(3);
    expect(result.toString(), '"number"').to.equal(_0ort);
  }

  @test("Should evaluate considering leading zeroes and resolve no room", "between")
  between_number_00abz_and_number_abzaa() {
    const _00abz = AlphabeticalDigits.from("!!abz");
    const abzaa = AlphabeticalDigits.from("abzaa");
    const _0o0b0 = "!o!b!";
    const between = inject(algorithms.between, system, algorithms, { number: AlphabeticalDigits });

    const result: AlphabeticalDigits = between(_00abz, abzaa, false);

    expect(result.lowerBound, '"lowerBound"').to.equal(0);
    expect(result.upperBound, '"upperBound"').to.equal(4);
    expect(result.toString(), '"number"').to.equal(_0o0b0);
  }

  @test("Should resolve a coersive no room case and add missing leading zeroes", "between")
  between_number_abyzz_and_number_abz_round() {
    const abyzz = AlphabeticalDigits.from("abyzz");
    const abz = AlphabeticalDigits.from("abz");
    const _0o0am = "!o!am";
    const between = inject(algorithms.between, system, algorithms, { number: AlphabeticalDigits });

    const result: AlphabeticalDigits = between(abyzz, abz, true);

    expect(result.lowerBound, '"lowerBound"').to.equal(0);
    expect(result.upperBound, '"upperBound"').to.equal(4);
    expect(result.toString(), '"number"').to.equal(_0o0am);
  }

  @test("Should resolve hidden leading zero", "between")
  between_number_r_and_number_ri() {
    const r = AlphabeticalDigits.from("r");
    const ri = AlphabeticalDigits.from("ri");
    const imm = "imm";
    const between = inject(algorithms.between, system, algorithms, { number: AlphabeticalDigits });

    const result: AlphabeticalDigits = between(r, ri, false);

    expect(result.lowerBound, '"lowerBound"').to.equal(-1);
    expect(result.upperBound, '"upperBound"').to.equal(1);
    expect(result.toString(), '"number"').to.equal(imm);
  }

  @test("Should get the exact middle point from the system", "between")
  between_number_a_and_number_z() {
    const a = AlphabeticalDigits.from("a");
    const z = AlphabeticalDigits.from("z");
    const mm = "mm";
    const between = inject(algorithms.between, system, algorithms, { number: AlphabeticalDigits });

    const result: AlphabeticalDigits = between(a, z, false);

    expect(result.lowerBound, '"lowerBound"').to.equal(-1);
    expect(result.upperBound, '"upperBound"').to.equal(0);
    expect(result.toString(), '"number"').to.equal(mm);
  }

  @test("Should get the middle value from the system rounded", "between")
  between_number_a_and_number_z_round() {
    const a = AlphabeticalDigits.from("a");
    const z = AlphabeticalDigits.from("z");
    const n = "n";
    const between = inject(algorithms.between, system, algorithms, { number: AlphabeticalDigits });

    const result: AlphabeticalDigits = between(a, z, true);

    expect(result.lowerBound, '"lowerBound"').to.equal(0);
    expect(result.upperBound, '"upperBound"').to.equal(0);
    expect(result.toString(), '"number"').to.equal(n);
  }

  @test("Should get the middle value from the system rounded", "between")
  between_number_a_and_number_c_round() {
    const a = AlphabeticalDigits.from("a");
    const c = AlphabeticalDigits.from("c");
    const b = "b";
    const between = inject(algorithms.between, system, algorithms, { number: AlphabeticalDigits });

    const result: AlphabeticalDigits = between(a, c, true);

    expect(result.lowerBound, '"lowerBound"').to.equal(0);
    expect(result.upperBound, '"upperBound"').to.equal(0);
    expect(result.toString(), '"number"').to.equal(b);
  }
}

export default AlgorithmsTestBetween;
