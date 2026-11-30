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

class AlgorithmsTestDiverge extends Spec {
  constructor() {
    super("algorithms: diverge", "Integration Test");
  }

  @setup
  init() {}

  @test("Should handle complex numbers", "diverge")
  diverge_number_0xca_and_number_0xaa() {
    const _0xca = AlphabeticalDigits.from("!xca");
    const _0xaa = AlphabeticalDigits.from("!xaa");
    const _0xb = "!xb";
    const diverge = inject(algorithms.diverge, system, algorithms, { number: AlphabeticalDigits });

    const result: AlphabeticalDigits = diverge(_0xca, _0xaa);

    expect(result.lowerBound, '"lowerBound"').to.equal(0);
    expect(result.upperBound, '"upperBound"').to.equal(2);
    expect(result.toString(), '"number"').to.equal(_0xb);
  }

  @test("Should avoid overlap when there is no room and is in the limit of the system", "diverge")
  diverge_number_yz_and_number_zzzy() {
    const yz = AlphabeticalDigits.from("yz");
    const zzzy = AlphabeticalDigits.from("zzzy");
    const zl = "zl";
    const diverge = inject(algorithms.diverge, system, algorithms, { number: AlphabeticalDigits });

    const result: AlphabeticalDigits = diverge(yz, zzzy);

    expect(result.lowerBound, '"lowerBound"').to.equal(0);
    expect(result.upperBound, '"upperBound"').to.equal(1);
    expect(result.toString(), '"number"').to.equal(zl);
  }

  @test("Should get the middle character ignoring the offset", "diverge")
  diverge_number_a_and_number_zz() {
    const a = AlphabeticalDigits.from("a");
    const zz = AlphabeticalDigits.from("zz");
    const n = "n";
    const diverge = inject(algorithms.diverge, system, algorithms, { number: AlphabeticalDigits });

    const result: AlphabeticalDigits = diverge(a, zz);

    expect(result.lowerBound, '"lowerBound"').to.equal(0);
    expect(result.upperBound, '"upperBound"').to.equal(0);
    expect(result.toString(), '"number"').to.equal(n);
  }

  @test("Should ignore and concat again leading zeroes", "diverge")
  diverge_number_00a_and_number_00z() {
    const _00a = AlphabeticalDigits.from("!!a");
    const _00z = AlphabeticalDigits.from("!!z");
    const _00n = "!!n";
    const diverge = inject(algorithms.diverge, system, algorithms, { number: AlphabeticalDigits });

    const result: AlphabeticalDigits = diverge(_00a, _00z);

    expect(result.lowerBound, '"lowerBound"').to.equal(0);
    expect(result.upperBound, '"upperBound"').to.equal(2);
    expect(result.toString(), '"number"').to.equal(_00n);
  }

  @test("Should extend itself when there is no room", "diverge")
  diverge_number_az_and_number_b0() {
    const az = AlphabeticalDigits.from("az");
    const b0 = AlphabeticalDigits.from("b!");
    const azm = "azm";
    const diverge = inject(algorithms.diverge, system, algorithms, { number: AlphabeticalDigits });

    const result: AlphabeticalDigits = diverge(az, b0);

    expect(result.lowerBound, '"lowerBound"').to.equal(-1);
    expect(result.upperBound, '"upperBound"').to.equal(1);
    expect(result.toString(), '"number"').to.equal(azm);
  }

  @test("Should order the values before evaluation", "diverge")
  diverge_number_ng_and_number_n() {
    const ng = AlphabeticalDigits.from("ng");
    const n = AlphabeticalDigits.from("n");
    const nd = "nd";
    const diverge = inject(algorithms.diverge, system, algorithms, { number: AlphabeticalDigits });

    const result: AlphabeticalDigits = diverge(ng, n);

    expect(result.lowerBound, '"lowerBound"').to.equal(0);
    expect(result.upperBound, '"upperBound"').to.equal(1);
    expect(result.toString(), '"number"').to.equal(nd);
  }

  @test("Should ignore repeated values then concatenate them again, work against zero space and ignore extra values", "diverge")
  diverge_number_abba_and_number_abccc() {
    const abba = AlphabeticalDigits.from("abba");
    const abccc = AlphabeticalDigits.from("abccc");
    const abbo = "abbo";
    const diverge = inject(algorithms.diverge, system, algorithms, { number: AlphabeticalDigits });

    const result: AlphabeticalDigits = diverge(abba, abccc);

    expect(result.lowerBound, '"lowerBound"').to.equal(0);
    expect(result.upperBound, '"upperBound"').to.equal(3);
    expect(result.toString(), '"number"').to.equal(abbo);
  }

  @test("Should ignore repeated values then concatenate them again and extends because zero space", "diverge")
  diverge_number_nnnn_and_number_nnno() {
    const nnnn = AlphabeticalDigits.from("nnnn");
    const nnno = AlphabeticalDigits.from("nnno");
    const nnnnm = "nnnnm";
    const diverge = inject(algorithms.diverge, system, algorithms, { number: AlphabeticalDigits });

    const result: AlphabeticalDigits = diverge(nnnn, nnno);

    expect(result.lowerBound, '"lowerBound"').to.equal(-1);
    expect(result.upperBound, '"upperBound"').to.equal(3);
    expect(result.toString(), '"number"').to.equal(nnnnm);
  }

  @test("Should get the value before the middle value from the system", "diverge")
  diverge_number_0_and_number_z() {
    const _0 = AlphabeticalDigits.from("!");
    const z = AlphabeticalDigits.from("z");
    const m = "m";
    const diverge = inject(algorithms.diverge, system, algorithms, { number: AlphabeticalDigits });

    const result: AlphabeticalDigits = diverge(_0, z);

    expect(result.lowerBound, '"lowerBound"').to.equal(0);
    expect(result.upperBound, '"upperBound"').to.equal(0);
    expect(result.toString(), '"number"').to.equal(m);
  }

  @test("Should get the middle value from the system", "diverge")
  diverge_number_a_and_number_z() {
    const a = AlphabeticalDigits.from("a");
    const z = AlphabeticalDigits.from("z");
    const n = "n";
    const diverge = inject(algorithms.diverge, system, algorithms, { number: AlphabeticalDigits });

    const result: AlphabeticalDigits = diverge(a, z);

    expect(result.lowerBound, '"lowerBound"').to.equal(0);
    expect(result.upperBound, '"upperBound"').to.equal(0);
    expect(result.toString(), '"number"').to.equal(n);
  }
}

export default AlgorithmsTestDiverge;
