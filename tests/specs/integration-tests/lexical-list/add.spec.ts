// Node JS
import assert from "node:assert";
// Structures
import Spec from "../../../structures/test-spec.js";
import LexicalList from "../../../../src/lists/lexical-list.js";
// Decorators
import setup from "../../../decorators/setup.decorator.js";
import test from "../../../decorators/test.decorator.js";
import { Item, assert_ok, assert_lexical_error, assert_links, system, create, position } from "./helpers.js";

export default class LexicalListTestsAdd extends Spec {
  constructor() {
    super("Lexical List: Push and unshift", "Integration Test");
  }

  @setup
  init() {}

  @test("A new list should be empty.", "empty")
  lexical_list_new_is_empty() {
    const sut = new LexicalList<number, Item>(system);
    assert_links(sut, []);
    assert.equal(sut.selected(), undefined);
    assert.equal(assert_ok(sut.at(0)), undefined);
  }

  @test("Should push a single item to an empty list.", "push")
  lexical_list_push_item_to_empty_list() {
    const sut = new LexicalList<number, Item>(system);
    const value: Item = { id: 1, position: "" };

    const item = assert_ok(sut.push(value));

    assert.equal(item.id, 1);
    assert.equal(item.position.toString(), position(0));
    assert.equal(value.position, position(0), "The position must be written back into the wrapped object.");
    assert.equal(item.previous, undefined);
    assert.equal(item.next, undefined);
    assert.equal(sut.first(), item);
    assert.equal(sut.last(), item);
    assert_links(sut, [1]);
  }

  @test("Should push multiple items, linking them in both directions.", "push")
  lexical_list_push_multiple_items() {
    const sut = new LexicalList<number, Item>(system);

    const item1 = assert_ok(sut.push({ id: 1, position: "" }));
    const item2 = assert_ok(sut.push({ id: 2, position: "" }));
    const item3 = assert_ok(sut.push({ id: 3, position: "" }));

    assert.equal(item1.previous, undefined);
    assert.equal(item1.next, 2);
    assert.equal(item2.previous, 1);
    assert.equal(item2.next, 3);
    assert.equal(item3.previous, 2);
    assert.equal(item3.next, undefined);
    assert.equal(item1.position.toString(), position(0));
    assert.equal(item2.position.toString(), position(1));
    assert.equal(item3.position.toString(), position(2));
    assert_links(sut, [1, 2, 3]);
  }

  @test("Should ignore the incoming position and always append at the tail.", "push")
  lexical_list_push_ignores_incoming_position() {
    const sut = create(1);
    const item = assert_ok(sut.push({ id: 2, position: "aaaa" }));
    assert.equal(item.position.toString(), position(1));
    assert_links(sut, [1, 2]);
  }

  @test("Should push many items keeping the list consistent.", "push")
  lexical_list_push_many_items() {
    const ids = Array.from({ length: 50 }, (_, i) => i + 1);
    const sut = create(...ids);
    assert_links(sut, ids);
  }

  @test("Should reject items with a null or undefined id.", "push")
  lexical_list_push_invalid_id() {
    const sut = create(1);
    assert_lexical_error(sut.push({ id: undefined as any, position: "" }), "invalid-id");
    assert_lexical_error(sut.push({ id: null as any, position: "" }), "invalid-id");
    assert_links(sut, [1]);
    assert.equal(sut.find(undefined), undefined);
    assert.equal(sut.find(null), undefined);
  }

  @test("Should unshift a single item to an empty list.", "unshift")
  lexical_list_unshift_item_to_empty_list() {
    const sut = new LexicalList<number, Item>(system);
    const value: Item = { id: 1, position: "" };

    const item = assert_ok(sut.unshift(value));

    assert.equal(item.id, 1);
    assert.equal(item.position.toString(), position(0));
    assert.equal(value.position, position(0), "The position must be written back into the wrapped object.");
    assert.equal(item.previous, undefined);
    assert.equal(item.next, undefined);
    assert.equal(sut.first(), item);
    assert.equal(sut.last(), item);
    assert_links(sut, [1]);
  }

  @test("Should unshift multiple items, linking them in both directions.", "unshift")
  lexical_list_unshift_multiple_items() {
    const sut = new LexicalList<number, Item>(system);

    const item1 = assert_ok(sut.unshift({ id: 1, position: "" }));
    const item2 = assert_ok(sut.unshift({ id: 2, position: "" }));
    const item3 = assert_ok(sut.unshift({ id: 3, position: "" }));

    assert.equal(item3.previous, undefined);
    assert.equal(item3.next, 2);
    assert.equal(item2.previous, 3);
    assert.equal(item2.next, 1);
    assert.equal(item1.previous, 2);
    assert.equal(item1.next, undefined);
    assert_links(sut, [3, 2, 1]);
  }

  @test("Should ignore the incoming position and always insert at the head.", "unshift")
  lexical_list_unshift_ignores_incoming_position() {
    const sut = create(1);
    const item = assert_ok(sut.unshift({ id: 2, position: "zzzz" }));
    assert.equal(item.position.toString(), assert_ok(system.previous(sut.find(1)!.position)).toString());
    assert_links(sut, [2, 1]);
  }

  @test("Should unshift many items keeping the list consistent.", "unshift")
  lexical_list_unshift_many_items() {
    const sut = new LexicalList<number, Item>(system);
    const ids = Array.from({ length: 50 }, (_, i) => i + 1);
    for (const id of ids) assert_ok(sut.unshift({ id, position: "" }));
    assert_links(sut, [...ids].reverse());
  }

  @test("Should mix push and unshift keeping the list consistent.", "unshift")
  lexical_list_unshift_and_push() {
    const sut = new LexicalList<number, Item>(system);
    assert_ok(sut.push({ id: 1, position: "" }));
    assert_ok(sut.unshift({ id: 2, position: "" }));
    assert_ok(sut.push({ id: 3, position: "" }));
    assert_ok(sut.unshift({ id: 4, position: "" }));
    assert_links(sut, [4, 2, 1, 3]);
  }

  @test("Should keep unshifting after the first item is deleted or moved.", "unshift")
  lexical_list_unshift_after_mutations() {
    const sut = create(1, 2, 3);
    assert_ok(sut.delete(1));
    assert_ok(sut.unshift({ id: 4, position: "" }));
    assert_links(sut, [4, 2, 3]);
    assert_ok(sut.move(3, undefined, 4));
    assert_ok(sut.unshift({ id: 5, position: "" }));
    assert_links(sut, [5, 3, 4, 2]);
  }

  @test("Should accept unshifted items after the list was emptied.", "unshift")
  lexical_list_unshift_after_emptied() {
    const sut = create(1);
    assert_ok(sut.delete(1));
    assert_ok(sut.unshift({ id: 2, position: "" }));
    assert_ok(sut.unshift({ id: 3, position: "" }));
    assert_links(sut, [3, 2]);
  }

  @test("Should reject unshifted items with a null or undefined id.", "unshift")
  lexical_list_unshift_invalid_id() {
    const sut = create(1);
    assert_lexical_error(sut.unshift({ id: undefined as any, position: "" }), "invalid-id");
    assert_lexical_error(sut.unshift({ id: null as any, position: "" }), "invalid-id");
    assert_links(sut, [1]);
  }
}
