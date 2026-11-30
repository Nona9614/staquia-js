// Node JS
import assert from "node:assert";
// Structures
import Spec from "../../../structures/test-spec.js";
import LexicalList from "../../../../src/lists/lexical-list.js";
// Decorators
import setup from "../../../decorators/setup.decorator.js";
import test from "../../../decorators/test.decorator.js";
import { Item, assert_ok, assert_lexical_error, assert_links, system, create, position } from "./helpers.js";

export default class LexicalListTestsSetUntrusted extends Spec {
  constructor() {
    super("Lexical List: Set untrusted", "Integration Test");
  }

  @setup
  init() {}

  @test("Should repair positions with characters of another system when untrusted.", "set")
  lexical_list_set_untrusted_foreign_characters() {
    const sut = new LexicalList<number, Item>(system);
    const [affected] = assert_ok(
      sut.set(
        [
          { id: 1, position: "¼¼¼¼¼!" },
          { id: 2, position: "bbbb" },
          { id: 3, position: "aaAa" },
        ],
        { untrusted: true },
      ),
    );
    assert.deepEqual(
      affected.map((i) => i.id),
      [1, 3],
    );
    assert_links(sut, [2, 1, 3]);
  }

  @test("Should not affect any item on sorted untrusted input.", "set")
  lexical_list_set_untrusted_sorted() {
    const sut = new LexicalList<number, Item>(system);
    const [affected] = assert_ok(
      sut.set(
        [
          { id: 1, position: "aaaa" },
          { id: 2, position: "bbbb" },
        ],
        { untrusted: true },
      ),
    );
    assert.deepEqual(affected, []);
    assert_links(sut, [1, 2]);
  }

  @test("Should sort untrusted input by position without changing any position.", "set")
  lexical_list_set_untrusted_out_of_order() {
    const sut = new LexicalList<number, Item>(system);
    const [affected] = assert_ok(
      sut.set(
        [
          { id: 1, position: "cccc" },
          { id: 2, position: "aaaa" },
          { id: 3, position: "dddd" },
          { id: 4, position: "bbbb" },
        ],
        { untrusted: true },
      ),
    );
    assert.deepEqual(affected, []);
    assert_links(sut, [2, 4, 1, 3]);
  }

  @test("Should keep the first equal position and repair the others right after it.", "set")
  lexical_list_set_untrusted_equal() {
    const values: Item[] = [
      { id: 1, position: "aaaa" },
      { id: 2, position: "bbbb" },
      { id: 3, position: "bbbb" },
      { id: 4, position: "bbbb!!" },
      { id: 5, position: "cccc" },
    ];
    const sut = new LexicalList<number, Item>(system);
    const [affected] = assert_ok(sut.set(values, { untrusted: true }));
    assert.deepEqual(
      affected.map((i) => i.id),
      [3, 4],
    );
    assert_links(sut, [1, 2, 3, 4, 5]);
    for (const item of affected) assert.equal(values.find((v) => v.id === item.id)!.position, item.position.toString());
  }

  @test("Should append empty and invalid positions at the end in the incoming order.", "set")
  lexical_list_set_untrusted_missing_positions() {
    const sut = new LexicalList<number, Item>(system);
    const [affected] = assert_ok(
      sut.set(
        [
          { id: 1, position: "" },
          { id: 2, position: "bbbb" },
          { id: 3, position: "bbbbzzzzzzzzzz" },
          { id: 4, position: "aaaa" },
        ],
        { untrusted: true },
      ),
    );
    assert.deepEqual(
      affected.map((i) => i.id),
      [1, 3],
    );
    assert_links(sut, [4, 2, 1, 3]);
  }

  @test("Should give positions from the start when none is valid.", "set")
  lexical_list_set_untrusted_no_positions() {
    const sut = new LexicalList<number, Item>(system);
    const [affected] = assert_ok(
      sut.set(
        [
          { id: 1, position: "" },
          { id: 2, position: "" },
          { id: 3, position: "" },
        ],
        { untrusted: true },
      ),
    );
    assert.deepEqual(
      affected.map((i) => i.id),
      [1, 2, 3],
    );
    assert_links(sut, [1, 2, 3]);
    assert.equal(sut.first()!.position.toString(), position(0));
  }

  @test("Should repair many equal positions keeping them short.", "set")
  lexical_list_set_untrusted_many_equal() {
    const values: Item[] = [{ id: 0, position: "bbbb" }];
    for (let id = 1; id <= 30; id++) values.push({ id, position: "bbbb" });
    values.push({ id: 31, position: "bbbc" });
    const sut = new LexicalList<number, Item>(system);
    const [affected] = assert_ok(sut.set(values, { untrusted: true }));
    assert.equal(affected.length, 30);
    assert_links(
      sut,
      values.map((v) => v.id),
    );
  }

  @test("Should space every position again when there is no room to repair.", "set")
  lexical_list_set_untrusted_respace() {
    const sut = new LexicalList<number, Item>(system);
    const [affected] = assert_ok(
      sut.set(
        [
          { id: 1, position: "zzzz" },
          { id: 2, position: "zzzz" },
        ],
        { untrusted: true },
      ),
    );
    assert_links(sut, [1, 2]);
    assert.equal(sut.first()!.position.toString(), position(0));
    assert.deepEqual(
      affected.map((i) => i.id),
      [1, 2],
    );
  }

  @test("Should still reject invalid or duplicated ids when untrusted.", "set")
  lexical_list_set_untrusted_invalid_ids() {
    const sut = create(1);
    assert_lexical_error(sut.set([{ id: null as any, position: "aaaa" }], { untrusted: true }), "invalid-id");
    assert_lexical_error(
      sut.set(
        [
          { id: 7, position: "aaaa" },
          { id: 7, position: "bbbb" },
        ],
        { untrusted: true },
      ),
      "duplicate-id",
    );
    assert_links(sut, [1]);
  }
}
