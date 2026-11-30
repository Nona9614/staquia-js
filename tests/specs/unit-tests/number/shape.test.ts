// Chai
import { expect } from "chai";
// Structures
import Spec from "../../../structures/test-spec.js";
// Decorators
import test from "../../../decorators/test.decorator.js";
// Mocks
import AlphabeticalDigits from "../../../mocks/alphabetical-digits.js";
// Implementations
import JsonDigit from "../../../mocks/json-digits.js";

class NumberTestShape extends Spec {
  constructor() {
    super("number: shape", "Unit Test");
  }

  @test("Should clone all the digits")
  clone(): void {
    const digits = {
      0: 1,
      1: 1,
      2: 1,
    };
    const sut = JsonDigit.from(digits);

    const copy = sut.clone() as JsonDigit;
    const json = copy.toJson();

    expect(sut.lowerBound).to.equal(0);
    expect(sut.upperBound).to.equal(2);
    expect(json).to.eql({
      0: 1,
      1: 1,
      2: 1,
    });
  }

  @test("Should go pop the last digit")
  pop(): void {
    const digits = {
      0: 1,
      1: 1,
      2: 1,
    };
    const sut = JsonDigit.from(digits);

    sut.pop();
    const json = sut.toJson();

    expect(sut.lowerBound).to.equal(0);
    expect(sut.upperBound).to.equal(1);
    expect(json).to.eql({
      0: 1,
      1: 1,
    });
  }

  @test("Should extend the number with 2 zeroes to the left")
  expand() {
    const abz = AlphabeticalDigits.from("abz");

    abz.expand(2);

    expect(abz.toString(), '"abz" extends to "!!abz"').to.equal("!!abz");
  }

  @test("Should extend the number with 2 zeroes to the right")
  extend() {
    const abz = AlphabeticalDigits.from("abz");

    abz.extend(2);

    expect(abz.toString(), '"abz" extends to "abz!!"').to.equal("abz!!");
  }

  @test("Should stack the passed number to the top of the caller")
  stack() {
    const top = AlphabeticalDigits.from("nnnn");
    const number = AlphabeticalDigits.from("zzzz");

    number.stack(top);

    expect(number.toString(), '"nnnn" + "zzzz" = "nnnnzzzz"').to.equal("nnnnzzzz");
  }

  @test("Should remove all leading zeroes", "compact")
  compact_number_000z000() {
    const number = AlphabeticalDigits.from("!!!z!!!");

    number.compact();

    expect(number.toString(), '"!!!z!!!" -> "z!!!"').to.equal("z!!!");
  }

  @test("Should remove all leading zeroes", "compact")
  compact_number_000000() {
    const number = AlphabeticalDigits.from("!!!!!!");

    number.compact();

    expect(number.toString(), '"!!!!!!" -> "!"').to.equal("!");
  }

  @test("Should remove the least significant digits", "shrink")
  shrink(): void {
    const sut = JsonDigit.from({ 0: 1, 1: 2, 2: 3, 3: 4 });
    sut.shrink(2);
    expect(sut.lowerBound).to.equal(0);
    expect(sut.upperBound).to.equal(1);
    expect(sut.toJson()).to.eql({ 0: 3, 1: 4 });
  }

  @test("Should keep one digit when shrinking every digit", "shrink")
  shrink_all(): void {
    const sut = JsonDigit.from({ 0: 1, 1: 2 });
    sut.shrink(5);
    expect(sut.upperBound).to.equal(0);
    expect(sut.get(0)).to.equal(0);
  }
}

export default NumberTestShape;
