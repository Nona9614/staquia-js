// Node JS
import assert from "node:assert";
// Structures
import Spec from "../../../structures/test-spec.js";
import LexicalList from "../../../../src/lists/lexical-list.js";
// Decorators
import setup from "../../../decorators/setup.decorator.js";
import test from "../../../decorators/test.decorator.js";
import { Item, assert_ok, assert_lexical_error, assert_links, system, create, position } from "./helpers.js";

export default class LexicalListTestsIntegrity extends Spec {
  constructor() {
    super("Lexical List: Integrity", "Integration Test");
  }

  @setup
  init() {}

  @test("Should keep the list consistent against a reference array on random operations.", "randomized")
  lexical_list_randomized() {
    // Deterministic pseudo random generator (mulberry32) so failures are reproducible.
    let seed = 0x5eed;
    const random = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const pick = <V>(array: V[]) => array[Math.floor(random() * array.length)]!;

    const sut = new LexicalList<number, Item>(system);
    const reference: number[] = [];
    let nextId = 0;

    for (let step = 0; step < 400; step++) {
      const roll = random();
      let operation: string;

      if (reference.length < 2 || roll < 0.25) {
        operation = "push";
        const id = nextId++;
        assert_ok(sut.push({ id, position: "" }));
        reference.push(id);
      } else if (roll < 0.45) {
        operation = "unshift";
        const id = nextId++;
        assert_ok(sut.unshift({ id, position: "" }));
        reference.unshift(id);
      } else if (roll < 0.6) {
        operation = "delete";
        const id = pick(reference);
        assert_ok(sut.delete(id));
        reference.splice(reference.indexOf(id), 1);
      } else {
        operation = "move";
        const id = pick(reference);
        const others = reference.filter((other) => other !== id);
        // Index of the gap in `others` where the item is moved (0 = top, length = bottom).
        const gap = Math.floor(random() * (others.length + 1));
        const previous = others[gap - 1];
        const next = others[gap];
        const result = sut.move(id, previous, next);
        if (!result.ok) {
          // An exhausted gap is valid, the list must stay untouched and recover after sorting.
          assert.equal(result.error.type, "position", `Step ${step}: unexpected '${result.error.message}'.`);
          assert_links(sut, reference);
          assert_ok(sut.sort((a, b) => (a.position.toString() < b.position.toString() ? -1 : 1)));
        } else {
          reference.splice(0, reference.length, ...others.slice(0, gap), id, ...others.slice(gap));
        }
      }

      try {
        assert_links(sut, reference);
      } catch (error) {
        throw Error(`Step ${step} (${operation}): ${(error as Error).message}`);
      }
    }
  }

  @test("Should reject pushing an id that already exists.", "integrity")
  lexical_list_push_duplicate_id() {
    const sut = create(1, 2);
    assert_lexical_error(sut.push({ id: 1, position: "" }), "duplicate-id");
    assert_links(sut, [1, 2]);
  }

  @test("Should reject unshifting an id that already exists.", "integrity")
  lexical_list_unshift_duplicate_id() {
    const sut = create(1, 2);
    assert_lexical_error(sut.unshift({ id: 2, position: "" }), "duplicate-id");
    assert_links(sut, [1, 2]);
  }

  @test("Should reject setting an array with duplicated ids keeping the current content.", "integrity")
  lexical_list_set_duplicate_id() {
    const sut = create(1, 2);
    const result = sut.set([
      { id: 7, position: "aaaa" },
      { id: 7, position: "bbbb" },
    ]);
    assert_lexical_error(result, "duplicate-id");
    assert_links(sut, [1, 2]);
  }

  @test("Should accept an id again once its item was deleted.", "integrity")
  lexical_list_reuse_deleted_id() {
    const sut = create(1, 2);
    assert_ok(sut.delete(1));
    assert_ok(sut.push({ id: 1, position: "" }));
    assert_links(sut, [2, 1]);
  }

  @test("Should clear the selection when the selected item is deleted.", "integrity")
  lexical_list_delete_clears_selection() {
    const sut = create(1, 2);
    sut.select(2);
    assert_ok(sut.delete(2));
    assert.equal(sut.selected(), undefined);
  }

  @test("Should keep the selection when another item is deleted.", "integrity")
  lexical_list_delete_keeps_other_selection() {
    const sut = create(1, 2);
    sut.select(2);
    assert_ok(sut.delete(1));
    assert.equal(sut.selected()?.id, 2);
  }

  @test("Should clear the selection when the list is cleared or replaced.", "integrity")
  lexical_list_clear_and_set_clear_selection() {
    const sut = create(1, 2);
    sut.select(1);
    sut.clear();
    assert.equal(sut.selected(), undefined, "clear() must remove the selection.");
    assert_ok(sut.push({ id: 1, position: "" }));
    sut.select(1);
    assert_ok(sut.set([{ id: 1, position: "aaaa" }]));
    assert.equal(sut.selected(), undefined, "set() must remove the selection.");
  }
}
