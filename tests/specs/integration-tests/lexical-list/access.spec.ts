// Node JS
import assert from "node:assert";
// Structures
import Spec from "../../../structures/test-spec.js";
// Decorators
import setup from "../../../decorators/setup.decorator.js";
import test from "../../../decorators/test.decorator.js";
import { assert_ok, assert_lexical_error, assert_links, create, position } from "./helpers.js";

export default class LexicalListTestsAccess extends Spec {
  constructor() {
    super("Lexical List: Find, at and delete", "Integration Test");
  }

  @setup
  init() {}

  @test("Should find existing items and return undefined for missing ones.", "find")
  lexical_list_find() {
    const sut = create(1, 2, 3);
    assert.equal(sut.find(2)?.id, 2);
    assert.equal(sut.find(4), undefined);
    assert.equal(sut.find(undefined), undefined);
    assert.equal(sut.find(null), undefined);
  }

  @test("Should select an item and clear the selection with a missing id.", "find")
  lexical_list_select() {
    const sut = create(1, 2, 3);
    sut.select(2);
    assert.equal(sut.selected(), sut.find(2));
    sut.select(4);
    assert.equal(sut.selected(), undefined);
    sut.select(1);
    sut.select(null);
    assert.equal(sut.selected(), undefined);
  }

  @test("Should return the item at the given index.", "at")
  lexical_list_at() {
    const sut = create(10, 20, 30);
    assert.equal(assert_ok(sut.at(0))?.id, 10);
    assert.equal(assert_ok(sut.at(1))?.id, 20);
    assert.equal(assert_ok(sut.at(2))?.id, 30);
    assert.equal(assert_ok(sut.at("1"))?.id, 20, "Numeric strings must be supported.");
  }

  @test("Should return undefined for invalid or out of bounds indexes.", "at")
  lexical_list_at_out_of_bounds() {
    const sut = create(10, 20, 30);
    assert.equal(assert_ok(sut.at(3)), undefined);
    assert.equal(assert_ok(sut.at(-1)), undefined);
    assert.equal(assert_ok(sut.at("abc")), undefined);
    assert.equal(assert_ok(sut.at(null)), undefined);
    assert.equal(assert_ok(sut.at(undefined)), undefined);
  }

  @test("Should fail to delete an item that does not exist.", "delete")
  lexical_list_delete_missing() {
    const sut = create(1, 2);
    assert_lexical_error(sut.delete(3), "not-found");
    assert_lexical_error(sut.delete(undefined), "not-found");
    assert_links(sut, [1, 2]);
  }

  @test("Should fail to delete using a null id.", "delete")
  lexical_list_delete_null_id() {
    const sut = create(1, 2);
    assert_lexical_error(sut.delete(null), "not-found");
    assert_links(sut, [1, 2]);
  }

  @test("Should delete the only item leaving the list empty.", "delete")
  lexical_list_delete_only_item() {
    const sut = create(1);
    assert_ok(sut.delete(1));
    assert_links(sut, []);
  }

  @test("Should delete the first item and promote the next one as first.", "delete")
  lexical_list_delete_first() {
    const sut = create(1, 2, 3);
    assert_ok(sut.delete(1));
    assert_links(sut, [2, 3]);
  }

  @test("Should delete the last item and promote the previous one as last.", "delete")
  lexical_list_delete_last() {
    const sut = create(1, 2, 3);
    assert_ok(sut.delete(3));
    assert_links(sut, [1, 2]);
  }

  @test("Should delete a middle item and link its neighbors.", "delete")
  lexical_list_delete_middle() {
    const sut = create(1, 2, 3);
    assert_ok(sut.delete(2));
    assert_links(sut, [1, 3]);
  }

  @test("Should delete every item one by one.", "delete")
  lexical_list_delete_all() {
    const sut = create(1, 2, 3, 4, 5);
    const remaining = [1, 2, 3, 4, 5];
    for (const id of [3, 1, 5, 2, 4]) {
      assert_ok(sut.delete(id));
      remaining.splice(remaining.indexOf(id), 1);
      assert_links(sut, remaining);
    }
  }

  @test("Should not delete the same item twice.", "delete")
  lexical_list_delete_twice() {
    const sut = create(1, 2);
    assert_ok(sut.delete(1));
    assert_lexical_error(sut.delete(1), "not-found");
    assert_links(sut, [2]);
  }

  @test("Should keep appending after the new last item once the tail is deleted.", "delete")
  lexical_list_push_after_delete() {
    const sut = create(1, 2, 3);
    assert_ok(sut.delete(3));
    const item = assert_ok(sut.push({ id: 4, position: "" }));
    assert.equal(item.position.toString(), position(2));
    assert_links(sut, [1, 2, 4]);
  }

  @test("Should accept new items after the list was emptied.", "delete")
  lexical_list_push_after_emptied() {
    const sut = create(1, 2);
    assert_ok(sut.delete(1));
    assert_ok(sut.delete(2));
    assert_ok(sut.push({ id: 3, position: "" }));
    assert_ok(sut.push({ id: 4, position: "" }));
    assert_links(sut, [3, 4]);
  }
}
