// Node JS
import assert from "node:assert";
// Structures
import Spec from "../../../structures/test-spec.js";
import LexicalList from "../../../../src/lists/lexical-list.js";
// Decorators
import setup from "../../../decorators/setup.decorator.js";
import test from "../../../decorators/test.decorator.js";
import { Item, assert_ok, assert_lexical_error, assert_links, system, create, position } from "./helpers.js";

export default class LexicalListTestsSet extends Spec {
  constructor() {
    super("Lexical List: Set", "Integration Test");
  }

  @setup
  init() {}

  @test("Should build the list from an array of items.", "set")
  lexical_list_set() {
    const sut = new LexicalList<number, Item>(system);
    assert_ok(sut.set([
      { id: 1, position: "aaaa" },
      { id: 2, position: "bbbb" },
      { id: 3, position: "cccc" },
    ]));
    assert_links(sut, [1, 2, 3]);
    assert.equal(sut.find(2)?.position.toString(), "bbbb!");
  }

  @test("Should return no affected items and the list itself on trusted input.", "set")
  lexical_list_set_trusted_result() {
    const sut = new LexicalList<number, Item>(system);
    const [affected, list] = assert_ok(
      sut.set([
        { id: 1, position: "aaaa" },
        { id: 2, position: "bbbb" },
      ]),
    );
    assert.deepEqual(affected, []);
    assert.equal(list, sut);
  }

  @test("Should reject positions out of order keeping the current content.", "set")
  lexical_list_set_trusted_not_ordered() {
    const sut = create(1, 2);
    const values: Item[] = [
      { id: 7, position: "aaaa" },
      { id: 8, position: "cccc" },
      { id: 9, position: "bbbb" },
    ];
    const result = sut.set(values);
    assert_lexical_error(result, "not-ordered");
    if (!result.ok) {
      assert.ok(result.error.message.includes("(index 2: id 9 'bbbb' is not after id 8 'cccc')"), result.error.message);
      assert.ok(result.error.message.includes('COLLATE "C"'), result.error.message);
    }
    assert_links(sut, [1, 2]);
    assert.deepEqual(
      values.map((v) => v.position),
      ["aaaa", "cccc", "bbbb"],
      "The values must not be modified.",
    );
  }

  @test("Should reject equal positions when trusted.", "set")
  lexical_list_set_trusted_equal() {
    const sut = create(1);
    assert_lexical_error(
      sut.set([
        { id: 7, position: "bbbb" },
        { id: 8, position: "bbbb!!" },
      ]),
      "not-ordered",
    );
    assert_links(sut, [1]);
  }

  @test("Should reject empty or invalid positions when trusted keeping the current content.", "set")
  lexical_list_set_trusted_invalid_position() {
    const sut = create(1);
    const values: Item[] = [
      { id: 7, position: "aaaa" },
      { id: 8, position: "" },
    ];
    assert_lexical_error(sut.set(values), "position");
    assert_lexical_error(
      sut.set([
        { id: 7, position: "aaaa" },
        { id: 8, position: "bbbbzzzzzzzzzz" },
      ]),
      "position",
    );
    assert_links(sut, [1]);
    assert.equal(values[0]!.position, "aaaa", "The values must not be modified.");
  }

  @test("Should reject positions with characters of another system when trusted.", "set")
  lexical_list_set_trusted_foreign_characters() {
    const sut = create(1);
    assert_lexical_error(
      sut.set([
        { id: 7, position: "aaaa" },
        { id: 8, position: "¼¼¼¼¿!" },
      ]),
      "position",
    );
    assert_links(sut, [1]);
  }

  @test("Should replace the previous content when setting a new array.", "set")
  lexical_list_set_replaces() {
    const sut = create(1, 2, 3);
    assert_ok(sut.set([
      { id: 7, position: "aaaa" },
      { id: 8, position: "bbbb" },
    ]));
    assert_links(sut, [7, 8]);
    assert.equal(sut.find(1), undefined);
  }

  @test("Should empty the list when setting an empty array.", "set")
  lexical_list_set_empty() {
    const sut = create(1, 2, 3);
    assert_ok(sut.set([]));
    assert_links(sut, []);
  }

  @test("Should reject an array with a null or undefined id keeping the current content.", "set")
  lexical_list_set_invalid_id() {
    const sut = create(1, 2);
    const result = sut.set([
      { id: 7, position: "aaaa" },
      { id: undefined as any, position: "bbbb" },
    ]);
    assert_lexical_error(result, "invalid-id");
    assert_lexical_error(sut.set([{ id: null as any, position: "aaaa" }]), "invalid-id");
    assert_links(sut, [1, 2]);
  }

  @test("Should allow push, delete and move after setting an array.", "set")
  lexical_list_set_then_mutate() {
    const sut = new LexicalList<number, Item>(system);
    assert_ok(sut.set([
      { id: 1, position: "aaaa" },
      { id: 2, position: "bbbb" },
    ]));
    assert_ok(sut.push({ id: 3, position: "" }));
    assert_links(sut, [1, 2, 3]);
    assert_ok(sut.move(3, undefined, 1));
    assert_links(sut, [3, 1, 2]);
    assert_ok(sut.delete(1));
    assert_links(sut, [3, 2]);
  }

  @test("Should clear every item from the list.", "set")
  lexical_list_clear() {
    const sut = create(1, 2, 3);
    sut.clear();
    assert_links(sut, []);
    assert_ok(sut.push({ id: 4, position: "" }));
    assert_links(sut, [4]);
  }
}
