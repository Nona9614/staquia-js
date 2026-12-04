// Node JS
import assert from "node:assert";
// Structures
import Staquia from "../../../../src/entities/staquia.js";
import Spec from "../../../structures/test-spec.js";
import LexicalList from "../../../../src/lists/lexical-list.js";
// Decorators
import setup from "../../../decorators/setup.decorator.js";
import test from "../../../decorators/test.decorator.js";
import { Item, assert_ok, assert_lexical_error, assert_links, system, create, position, exhaust } from "./helpers.js";

export default class LexicalListTestsRepair extends Spec {
  constructor() {
    super("Lexical List: Repair", "Integration Test");
  }

  @setup
  init() {}

  @test("Should repair an exhausted gap changing only the items near it.", "repair")
  lexical_list_repair() {
    const sut = create(...Array.from({ length: 40 }, (_, i) => i + 1));
    const { previous, id } = exhaust(sut, 10, 11);
    const before = assert_ok(sut.toArray()).map((item) => item.id);

    const affected = assert_ok(sut.repair(previous));
    assert.ok(affected.length > 0 && affected.length <= 17, `${affected.length} items changed.`);
    assert_links(sut, before);
    for (const item of affected) assert.ok(item.position.toString().length <= 6, item.position.toString());

    assert_ok(sut.move(id, previous, 11));
  }

  @test("Should not change the positions that are already spaced.", "repair")
  lexical_list_repair_spaced() {
    const ids = Array.from({ length: 40 }, (_, i) => i + 1);
    const sut = create(...ids);
    assert.deepEqual(assert_ok(sut.repair(20)), []);
    assert_links(sut, ids);
  }

  @test("Should stack the positions from the other side when the window reaches an end.", "repair")
  lexical_list_repair_at_an_end() {
    const sut = create(...Array.from({ length: 20 }, (_, i) => i + 1));
    const { previous, id } = exhaust(sut, 1, 2);
    const before = assert_ok(sut.toArray()).map((item) => item.id);

    const affected = assert_ok(sut.repair(previous));
    assert.ok(affected.length > 0);
    assert_links(sut, before);
    // Stacked with `previous` from the item after the window: every position is as short as possible
    for (const item of affected) assert.equal(item.position.toString().length, 5, item.position.toString());

    assert_ok(sut.move(id, previous, 2));
  }

  @test("Should rebalance when the window covers the whole list.", "repair")
  lexical_list_repair_whole_list() {
    const sut = create(1, 2, 3);
    assert_ok(sut.move(3, 1, 2));

    const affected = assert_ok(sut.repair(3));
    assert.deepEqual(
      affected.map((i) => i.id),
      [3, 2],
    );
    assert_links(sut, [1, 3, 2]);
    [1, 3, 2].forEach((id, index) => assert.equal(sut.find(id)?.position.toString(), position(index)));
  }

  @test("Should grow the window until the items fit.", "repair")
  lexical_list_repair_reach() {
    const sut = create(...Array.from({ length: 40 }, (_, i) => i + 1));
    const { previous, id } = exhaust(sut, 10, 11);
    const before = assert_ok(sut.toArray()).map((item) => item.id);

    assert_ok(sut.repair(previous, 0));
    assert_links(sut, before);
    assert_ok(sut.move(id, previous, 11));
  }

  @test("Should fail with 'not-found' when there is no item with the id.", "repair")
  lexical_list_repair_not_found() {
    const sut = create(1, 2);
    assert_lexical_error(sut.repair(3), "not-found");
    assert_links(sut, [1, 2]);
  }

  @test("Should not change the list nor the objects when the system has no room to repair.", "repair")
  lexical_list_repair_without_room() {
    const sut = new LexicalList<number, Item>(Staquia.create("!", "a", "c", 1, 3, 0).unwrap());
    const objects = [
      { id: 1, position: "a!" },
      { id: 2, position: "b!" },
      { id: 3, position: "c!" },
    ];
    assert_ok(sut.set(objects));

    assert_lexical_error(sut.repair(2), "position");
    assert_links(sut, [1, 2, 3]);
    assert.deepEqual(
      objects.map((object) => object.position),
      ["a!", "b!", "c!"],
    );
  }

  @test("Should release every reference when destroyed.", "destroy")
  lexical_list_destroy() {
    const sut = create(1, 2);
    sut.select(1);
    sut.destroy();
    assert.equal(sut.first(), undefined);
    assert.equal(sut.last(), undefined);
    assert.equal(sut.selected(), undefined);
  }
}
