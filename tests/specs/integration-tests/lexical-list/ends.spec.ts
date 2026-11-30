// Node JS
import assert from "node:assert";
// Structures
import Spec from "../../../structures/test-spec.js";
import LexicalList from "../../../../src/lists/lexical-list.js";
// Decorators
import setup from "../../../decorators/setup.decorator.js";
import test from "../../../decorators/test.decorator.js";
import { Item, assert_ok, assert_links, system, create, position, assert_head, assert_tail } from "./helpers.js";

export default class LexicalListTestsEnds extends Spec {
  constructor() {
    super("Lexical List: Head and tail", "Integration Test");
  }

  @setup
  init() {}

  @test("The head of an empty list should be the start position.", "head")
  lexical_list_head_of_empty_list() {
    const sut = new LexicalList<number, Item>(system);
    assert.equal(assert_ok(sut.head()).toString(), position(0));
  }

  @test("The head should be the position before the first item.", "head")
  lexical_list_head_before_first() {
    const sut = create(1, 2);
    assert_head(sut);
  }

  @test("The head should be before a single item.", "head")
  lexical_list_head_single_item() {
    const sut = create(1);
    assert_head(sut);
  }

  @test("The head should be based on the positions given to set.", "head")
  lexical_list_head_after_set() {
    const sut = new LexicalList<number, Item>(system);
    assert_ok(sut.set([
      { id: 1, position: "bbbb" },
      { id: 2, position: "cccc" },
    ]));
    assert_head(sut);
  }

  @test("The head should follow the new first item after a delete.", "head")
  lexical_list_head_after_delete() {
    const sut = create(1, 2, 3);
    assert_ok(sut.delete(1));
    assert_links(sut, [2, 3]);
    assert_head(sut);
  }

  @test("The head should follow the new first item after moves.", "head")
  lexical_list_head_after_move() {
    const sut = create(1, 2, 3);
    assert_ok(sut.move(3, undefined, 1));
    assert_links(sut, [3, 1, 2]);
    assert_head(sut);
    assert_ok(sut.move(3, 2, undefined));
    assert_links(sut, [1, 2, 3]);
    assert_head(sut);
  }

  @test("The head should not modify the list.", "head")
  lexical_list_head_is_read_only() {
    const sut = create(1, 2, 3);
    const before = assert_ok(sut.toArray()).map((i) => i.position.toString());
    assert_ok(sut.head());
    assert_ok(sut.head());
    assert_links(sut, [1, 2, 3]);
    assert.deepEqual(
      assert_ok(sut.toArray()).map((i) => i.position.toString()),
      before,
    );
  }

  @test("The tail of an empty list should be the start position.", "tail")
  lexical_list_tail_of_empty_list() {
    const sut = new LexicalList<number, Item>(system);
    assert.equal(assert_ok(sut.tail()).toString(), position(0));
  }

  @test("The tail should be the position after the last item.", "tail")
  lexical_list_tail_after_last() {
    const sut = create(1, 2);
    assert.equal(assert_ok(sut.tail()).toString(), position(2));
    assert_tail(sut);
  }

  @test("The tail should be after a single item.", "tail")
  lexical_list_tail_single_item() {
    const sut = create(1);
    assert_tail(sut);
  }

  @test("The tail should be based on the positions given to set.", "tail")
  lexical_list_tail_after_set() {
    const sut = new LexicalList<number, Item>(system);
    assert_ok(sut.set([
      { id: 1, position: "bbbb" },
      { id: 2, position: "cccc" },
    ]));
    assert_tail(sut);
  }

  @test("The tail should follow the new last item after a delete.", "tail")
  lexical_list_tail_after_delete() {
    const sut = create(1, 2, 3);
    assert_ok(sut.delete(3));
    assert_links(sut, [1, 2]);
    assert_tail(sut);
  }

  @test("The tail should follow the new last item after moves.", "tail")
  lexical_list_tail_after_move() {
    const sut = create(1, 2, 3);
    assert_ok(sut.move(1, 3, undefined));
    assert_links(sut, [2, 3, 1]);
    assert_tail(sut);
    assert_ok(sut.move(1, undefined, 2));
    assert_links(sut, [1, 2, 3]);
    assert_tail(sut);
  }

  @test("The tail should not modify the list.", "tail")
  lexical_list_tail_is_read_only() {
    const sut = create(1, 2, 3);
    const before = assert_ok(sut.toArray()).map((i) => i.position.toString());
    assert_ok(sut.tail());
    assert_ok(sut.tail());
    assert_links(sut, [1, 2, 3]);
    assert.deepEqual(
      assert_ok(sut.toArray()).map((i) => i.position.toString()),
      before,
    );
  }
}
