// Node JS
import assert from "node:assert";
// Structures
import Spec from "../../../structures/test-spec.js";
import LexicalList from "../../../../src/lists/lexical-list.js";
// Errors
import LexicalError from "../../../../src/errors/lexical-error.js";
// Decorators
import setup from "../../../decorators/setup.decorator.js";
import test from "../../../decorators/test.decorator.js";
import { Item, assert_ok, assert_lexical_error, assert_links, system, create, position } from "./helpers.js";

export default class LexicalListTestsEdgeCases extends Spec {
  constructor() {
    super("Lexical List: Edge cases", "Integration Test");
  }

  @setup
  init() {}

  @test("Should repair around an item with id 0.", "falsy ids")
  lexical_list_repair_zero_id() {
    const sut = create(0, 1, 2);
    assert_ok(sut.move(2, 0, 1));
    assert_ok(sut.repair(2));
    assert_links(sut, [0, 2, 1]);
  }

  @test("Should delete the item after an item with id 0.", "falsy ids")
  lexical_list_delete_after_zero_id() {
    const sut = create(0, 1, 2);
    assert_ok(sut.delete(1));
    assert_links(sut, [0, 2]);
  }

  @test("Should delete the item before an item with id 0.", "falsy ids")
  lexical_list_delete_before_zero_id() {
    const sut = create(1, 2, 0);
    assert_ok(sut.delete(2));
    assert_links(sut, [1, 0]);
  }

  @test("Should move an item next to an item with id 0.", "falsy ids")
  lexical_list_move_around_zero_id() {
    const sut = create(0, 1, 2);
    assert_ok(sut.move(2, 0, 1));
    assert_links(sut, [0, 2, 1]);
    assert_ok(sut.move(0, 1, undefined));
    assert_links(sut, [2, 1, 0]);
  }

  @test("Should work with string ids, including the empty string.", "falsy ids")
  lexical_list_string_ids() {
    const sut = new LexicalList<string, { id: string; position: string }>(system);
    for (const id of ["", "a", "b", "c"]) assert_ok(sut.push({ id, position: "" }));
    assert_ok(sut.delete("a"));
    assert_ok(sut.move("", "b", "c"));
    assert_ok(sut.unshift({ id: "d", position: "" }));
    const ids = assert_ok(sut.toArray()).map((i) => i.id);
    assert.deepEqual(ids, ["d", "b", "", "c"]);
    assert.equal(sut.first()?.id, "d");
    assert.equal(sut.last()?.id, "c");
    assert.equal(sut.find("")?.previous, "b");
    assert.equal(sut.find("")?.next, "c");
  }

  @test("Should write the new position back into the wrapped object on move.", "persistence")
  lexical_list_move_writes_back() {
    const values: Item[] = [1, 2, 3].map((id) => ({ id, position: "" }));
    const sut = new LexicalList<number, Item>(system);
    for (const value of values) assert_ok(sut.push(value));
    const item = assert_ok(sut.move(3, 1, 2));
    assert.equal(values[2]!.position, item.position.toString());
  }

  @test("Should write the new positions back into the wrapped objects on sort.", "persistence")
  lexical_list_sort_writes_back() {
    const values: Item[] = [1, 2, 3].map((id) => ({ id, position: "" }));
    const sut = new LexicalList<number, Item>(system);
    for (const value of values) assert_ok(sut.push(value));
    assert_ok(sut.sort((a, b) => b.id - a.id));
    for (const value of values) assert.equal(value.position, sut.find(value.id)!.position.toString());
  }

  @test("Should only change the position of the moved item.", "persistence")
  lexical_list_move_changes_single_position() {
    const values: Item[] = [1, 2, 3, 4, 5].map((id) => ({ id, position: "" }));
    const sut = new LexicalList<number, Item>(system);
    for (const value of values) assert_ok(sut.push(value));

    const moves: [number, number | undefined, number | undefined][] = [
      [5, 1, 2], // 1 5 2 3 4
      [1, 4, undefined], // 5 2 3 4 1
      [3, 4, 1], // 5 2 4 3 1
      [2, undefined, 5], // 2 5 4 3 1
    ];
    for (const [id, previous, next] of moves) {
      const before = values.map((v) => v.position);
      assert_ok(sut.move(id, previous, next));
      values.forEach((value, index) => {
        if (value.id === id) assert.notEqual(value.position, before[index], `The moved item (id: ${id}) must change its position.`);
        else assert.equal(value.position, before[index], `The item (id: ${value.id}) must keep its position when moving the item (id: ${id}).`);
      });
    }
  }

  @test("Should rebuild the same list from the stored positions sorted as strings.", "persistence")
  lexical_list_rebuild_from_stored_positions() {
    // Arrange: mutate the list as an application would do.
    const sut = create(1, 2, 3, 4, 5, 6);
    assert_ok(sut.move(6, 1, 2)); // 1 6 2 3 4 5
    assert_ok(sut.move(2, undefined, 1)); // 2 1 6 3 4 5
    assert_ok(sut.unshift({ id: 7, position: "" })); // 7 2 1 6 3 4 5
    assert_ok(sut.delete(4)); // 7 2 1 6 3 5
    assert_ok(sut.move(7, 3, 5)); // 2 1 6 3 7 5
    assert_ok(sut.move(1, 6, 3)); // 2 6 1 3 7 5
    const expected = [2, 6, 1, 3, 7, 5];
    assert_links(sut, expected);

    // Act: simulate the stored records, loaded sorted by the position column.
    const records = assert_ok(sut.toArray())
      .map((i) => ({ id: i.id, position: i.position.toString() }))
      .sort((a, b) => (a.position < b.position ? -1 : a.position > b.position ? 1 : 0));
    const reloaded = new LexicalList<number, Item>(system);
    assert_ok(reloaded.set(records));

    assert_links(reloaded, expected);
  }

  @test("Should fail without changes when a gap is exhausted and recover after sorting.", "threshold")
  lexical_list_threshold_and_rebalance() {
    const sut = create(1, 2, 3);
    const order = [1, 2, 3];

    // Keep moving the last item right after the first one until the gap is exhausted.
    let failure: LexicalError | undefined;
    for (let i = 0; i < 500 && !failure; i++) {
      const last = sut.last()!.id;
      const second = sut.find(sut.first()!.next!)!.id;
      const before = assert_ok(sut.toArray()).map((item) => item.position.toString());
      const result = sut.move(last, sut.first()!.id, second);
      if (!result.ok) {
        failure = result.error;
        assert_links(sut, order);
        assert.deepEqual(
          assert_ok(sut.toArray()).map((item) => item.position.toString()),
          before,
          "A failed move must not change any position.",
        );
      } else {
        order.splice(order.indexOf(last), 1);
        order.splice(1, 0, last);
        assert_links(sut, order);
      }
    }
    assert.ok(failure, "The gap was never exhausted.");
    assert.equal(failure.type, "position");

    // Sorting by the current position re-spaces every item keeping the order.
    assert_ok(sut.sort((a, b) => (a.position.toString() < b.position.toString() ? -1 : 1)));
    assert_links(sut, order);
    const last = sut.last()!.id;
    assert_ok(sut.move(last, sut.first()!.id, sut.find(sut.first()!.next!)!.id));
  }

  @test("Should fail without changes when pushing past the end of N and recover after sorting.", "threshold")
  lexical_list_push_past_n_end() {
    const sut = new LexicalList<number, Item>(system);
    assert_ok(sut.set([{ id: 1, position: "zzzy" }]));
    assert_ok(sut.push({ id: 2, position: "" }));
    assert.equal(sut.last()!.position.toString(), "zzzz!");

    assert_lexical_error(sut.push({ id: 3, position: "" }), "position");
    assert_links(sut, [1, 2]);

    assert_ok(sut.sort((a, b) => (a.position.toString() < b.position.toString() ? -1 : 1)));
    assert_ok(sut.push({ id: 3, position: "" }));
    assert_links(sut, [1, 2, 3]);
  }

  @test("Should fail without changes when unshifting past the start of N and recover after sorting.", "threshold")
  lexical_list_unshift_past_n_start() {
    const sut = new LexicalList<number, Item>(system);
    assert_ok(sut.set([{ id: 1, position: "!!!a" }]));
    assert_ok(sut.unshift({ id: 2, position: "" }));
    assert.equal(sut.first()!.position.toString(), "!!!!!");

    assert_lexical_error(sut.unshift({ id: 3, position: "" }), "position");
    assert_links(sut, [2, 1]);

    assert_ok(sut.sort((a, b) => (a.position.toString() < b.position.toString() ? -1 : 1)));
    assert_ok(sut.unshift({ id: 3, position: "" }));
    assert_links(sut, [3, 2, 1]);
  }
}
