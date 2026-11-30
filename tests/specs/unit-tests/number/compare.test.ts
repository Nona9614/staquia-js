// Chai
import { expect } from "chai";
// Structures
import Spec from "../../../structures/test-spec.js";
// Decorators
import test from "../../../decorators/test.decorator.js";
// Mocks
import AlphabeticalDigits from "../../../mocks/alphabetical-digits.js";

class NumberTestCompare extends Spec {
  constructor() {
    super("number: compare", "Unit Test");
  }

  @test("Should return false when the left number is not greater than the right number", "greater-than")
  greater_than_left_a_right_b() {
    const a = AlphabeticalDigits.from("a");
    const b = AlphabeticalDigits.from("b");

    const result = a.greater(b);

    expect(result, '"a" > "b"').to.false;
  }

  @test("Should return true when the number is greater than the false number", "greater-than")
  greater_than_left_b_right_a() {
    const b = AlphabeticalDigits.from("b");
    const a = AlphabeticalDigits.from("a");

    const result = b.greater(a);

    expect(result, '"b" > "a"').to.true;
  }

  @test("Should return true when the long number is greater than the right long number", "greater-than")
  greater_than_left_cba_right_abc() {
    const cba = AlphabeticalDigits.from("cba");
    const abc = AlphabeticalDigits.from("abc");

    const result = cba.greater(abc);

    expect(result, '"cba" > "abc"').to.true;
  }

  @test("Should return true when the number with repeated digits is greater than the right number", "greater-than")
  greater_than_left_xyz_right_xyy() {
    const xyz = AlphabeticalDigits.from("xyz");
    const xyy = AlphabeticalDigits.from("xyy");

    const result = xyz.greater(xyy);

    expect(result, '"xyz" > "xyy"').to.true;
  }

  @test("Should return false when the left number is not greater or equal than the right number", "greater-or-equal-than")
  greater_or_equal_than_left_a_right_b() {
    const a = AlphabeticalDigits.from("a");
    const b = AlphabeticalDigits.from("b");

    const result = a.greaterOrEqual(b);

    expect(result, '"a" >= "b"').to.false;
  }

  @test("Should return true when the number is greater or equal than the false number", "greater-or-equal-than")
  greater_or_equal_than_left_b_right_a() {
    const b = AlphabeticalDigits.from("b");
    const a = AlphabeticalDigits.from("a");

    const result = b.greaterOrEqual(a);

    expect(result, '"b" >= "a"').to.true;
  }

  @test("Should return true when the numbers are equal but they may contain leading zeroes", "greater-or-equal-than")
  greater_or_equal_than_left_00n_right_0n() {
    const _00n = AlphabeticalDigits.from("!!n");
    const _0n = AlphabeticalDigits.from("!n");

    const result = _00n.greaterOrEqual(_0n);

    expect(result, '"!!n" >= "!n"').to.true;
  }

  @test("Should return true when the long number is greater or equal than the right long number", "greater-or-equal-than")
  greater_or_equal_than_left_cba_right_abc() {
    const cba = AlphabeticalDigits.from("cba");
    const abc = AlphabeticalDigits.from("abc");

    const result = cba.greaterOrEqual(abc);

    expect(result, '"cba" >= "abc"').to.true;
  }

  @test("Should return false when the left number is not less than the right number", "less-than")
  less_than_left_b_right_a() {
    const b = AlphabeticalDigits.from("b");
    const a = AlphabeticalDigits.from("a");

    const result = b.less(a);

    expect(result, '"b" < "a"').to.false;
  }

  @test("Should return true when the number is less than the false number", "less-than")
  less_than_left_a_right_b() {
    const a = AlphabeticalDigits.from("a");
    const b = AlphabeticalDigits.from("b");

    const result = a.less(b);

    expect(result, '"a" < "b"').to.true;
  }

  @test("Should return true when the long number is less than the right long number", "less-than")
  less_than_left_abc_right_cba() {
    const abc = AlphabeticalDigits.from("abc");
    const cba = AlphabeticalDigits.from("cba");

    const result = abc.less(cba);

    expect(result, '"abc" < "cba"').to.true;
  }

  @test("Should return true when the number with repeated digits is less than the right number", "less-than")
  less_than_left_xyy_right_xyzr() {
    const xyy = AlphabeticalDigits.from("xyy");
    const xyzr = AlphabeticalDigits.from("xyzr");

    const result = xyy.less(xyzr);

    expect(result, '"xyy" < "xyzr"').to.true;
  }

  @test("Should return false when the left number is not less or equal than the right number", "less-or-equal-than")
  less_or_equal_than_left_b_right_a() {
    const b = AlphabeticalDigits.from("b");
    const a = AlphabeticalDigits.from("a");

    const result = b.lessOrEqual(a);

    expect(result, '"b" >= "a"').to.false;
  }

  @test("Should return true when the number is less or equal than the false number", "less-or-equal-than")
  less_or_equal_than_left_a_right_b() {
    const a = AlphabeticalDigits.from("a");
    const b = AlphabeticalDigits.from("b");

    const result = a.lessOrEqual(b);

    expect(result, '"a" >= "b"').to.true;
  }

  @test("Should return true when the numbers are equal but they may contain leading zeroes", "less-or-equal-than")
  less_or_equal_than_left_n_right_00n() {
    const _n = AlphabeticalDigits.from("n");
    const _000n = AlphabeticalDigits.from("!!!n");

    const result = _n.lessOrEqual(_000n);

    expect(result, '"n" >= "!!!n"').to.true;
  }

  @test("Should return true when the long number is less or equal than the right long number", "less-or-equal-than")
  less_or_equal_than_left_abc_right_cba() {
    const abc = AlphabeticalDigits.from("abc");
    const cba = AlphabeticalDigits.from("cba");

    const result = abc.lessOrEqual(cba);

    expect(result, '"abc" >= "cba"').to.true;
  }

  @test("Should return true when the number with repeated digits is less or equal than the right number", "less-or-equal-than")
  less_or_equal_than_left_xyy_right_xyzr() {
    const xyy = AlphabeticalDigits.from("xyy");
    const xyzr = AlphabeticalDigits.from("xyzr");

    const result = xyy.lessOrEqual(xyzr);

    expect(result, '"xyy" >= "xyzr"').to.true;
  }

  @test("Should return false when the left number is not equal to the right number", "equal-to")
  equal_to_left_a_right_b() {
    const a = AlphabeticalDigits.from("a");
    const _b = AlphabeticalDigits.from("b");

    const result = a.equal(_b);

    expect(result, '"a" == "b"').to.false;
  }

  @test("Should return true when the number is equal to the false number", "equal-to")
  equal_to_left_n_right_n() {
    const n = AlphabeticalDigits.from("n");
    const _n = AlphabeticalDigits.from("n");

    const result = n.equal(_n);

    expect(result, '"n" == "n"').to.true;
  }

  @test("Should return true when the long number is equal to the right long number", "equal-to")
  equal_to_left_xyz_right_xyz() {
    const xyz = AlphabeticalDigits.from("xyz");
    const _xyz = AlphabeticalDigits.from("xyz");

    const result = xyz.equal(_xyz);

    expect(result, '"xyz" == "xyz"').to.true;
  }

  @test("Should return 'greater' when the left value is bigger than the right value", "compare")
  compare_left_tr0xu0_right_tr0kzn() {
    const tr0xu0 = AlphabeticalDigits.from("tr!xu!");
    const tr0kzn = AlphabeticalDigits.from("tr!kzn");

    const result = tr0xu0.compare(tr0kzn);

    expect(result, '"tr!xu!" > "tr!kzn"').to.equal("greater");
  }

  @test("Should return 'equal' when the left value is equal to the right value", "compare")
  compare_left_0ufad_right_ufad() {
    const _0ufad = AlphabeticalDigits.from("!ufad");
    const _ufad = AlphabeticalDigits.from("ufad");

    const result = _0ufad.compare(_ufad);

    expect(result, '"!ufad"  "ufad"').to.equal("equal");
  }

  @test("Should return 'less' when the left value is smaller than the right value", "compare")
  compare_left_plkg_right_plkga() {
    const plkg = AlphabeticalDigits.from("plkg");
    const plkga = AlphabeticalDigits.from("plkga");

    const result = plkg.compare(plkga);

    expect(result, '"plkg" ~ "plkga"').to.equal("less");
  }
}

export default NumberTestCompare;
