// Node JS
import assert from "node:assert";
// Structures
import Spec from "../../../structures/test-spec.js";
// Decorators
import setup from "../../../decorators/setup.decorator.js";
import test from "../../../decorators/test.decorator.js";
import { assert_ok, assert_lexical_error, assert_links, create, position } from "./helpers.js";

export default class LexicalListTestsMove extends Spec {
  constructor() {
    super("Lexical List: Move", "Integration Test");
  }

  @setup
  init() {}

  @test("Should fail to move an item that does not exist.", "move")
  lexical_list_move_missing() {
    const sut = create(1, 2);
    assert_lexical_error(sut.move(3, 1, 2), "not-found");
    assert_links(sut, [1, 2]);
  }

  @test("Should fail to move when no neighbor is provided.", "move")
  lexical_list_move_without_neighbors() {
    const sut = create(1, 2);
    assert_lexical_error(sut.move(1), "position");
    assert_lexical_error(sut.move(1, null, null), "position");
    assert_links(sut, [1, 2]);
  }

  @test("Should fail to move when a provided neighbor does not exist.", "move")
  lexical_list_move_missing_neighbor() {
    const sut = create(1, 2, 3);
    assert_lexical_error(sut.move(1, 5, 6), "not-found");
    assert_lexical_error(sut.move(1, 3, 6), "not-found");
    assert_lexical_error(sut.move(3, 5, 1), "not-found");
    assert_links(sut, [1, 2, 3]);
  }

  @test("Should fail to move an item next to itself.", "move")
  lexical_list_move_next_to_itself() {
    const sut = create(1, 2, 3);
    assert_lexical_error(sut.move(2, 2, 3), "not-adjacent");
    assert_lexical_error(sut.move(2, 1, 2), "not-adjacent");
    assert_links(sut, [1, 2, 3]);
  }

  @test("Should fail to move between two items that are not adjacent.", "move")
  lexical_list_move_not_adjacent() {
    const sut = create(1, 2, 3, 4);
    const before = assert_ok(sut.toArray()).map((i) => i.position.toString());
    assert_lexical_error(sut.move(4, 1, 3), "not-adjacent");
    assert_lexical_error(sut.move(1, 4, 2), "not-adjacent");
    assert_lexical_error(sut.move(2, 3, 1), "not-adjacent");
    assert_links(sut, [1, 2, 3, 4]);
    assert.deepEqual(
      assert_ok(sut.toArray()).map((i) => i.position.toString()),
      before,
      "A failed move must not change any position.",
    );
  }

  @test("Should fail to move to an end when the single neighbor is not at that end.", "move")
  lexical_list_move_single_neighbor_not_at_end() {
    const sut = create(1, 2, 3);
    assert_lexical_error(sut.move(3, 1, undefined), "not-adjacent");
    assert_lexical_error(sut.move(1, undefined, 3), "not-adjacent");
    assert_links(sut, [1, 2, 3]);
  }

  @test("Should accept neighbors that are only adjacent once the item is unlinked.", "move")
  lexical_list_move_adjacent_after_unlink() {
    // 1 and 3 are only adjacent because 2 sits between them.
    const sut = create(1, 2, 3, 4);
    assert_ok(sut.move(2, 3, 4));
    assert_links(sut, [1, 3, 2, 4]);
    // 2 is the first item only because 1 is the item being moved.
    const other = create(1, 2, 3);
    assert_ok(other.move(1, 3, undefined));
    assert_links(other, [2, 3, 1]);
  }

  @test("Should not change anything when moving an item to its current place.", "move")
  lexical_list_move_same_place() {
    const sut = create(1, 2, 3);
    const position = sut.find(2)!.position.toString();
    assert_ok(sut.move(2, 1, 3));
    assert_ok(sut.move(1, undefined, 2));
    assert_ok(sut.move(3, 2, undefined));
    assert.equal(sut.find(2)!.position.toString(), position, "The position must not change.");
    assert_links(sut, [1, 2, 3]);
  }

  @test("Should treat null neighbor ids as no neighbor.", "move")
  lexical_list_move_null_neighbors() {
    const sut = create(1, 2, 3);
    assert_ok(sut.move(3, null, 1));
    assert_links(sut, [3, 1, 2]);
    assert_ok(sut.move(3, 2, null));
    assert_links(sut, [1, 2, 3]);
  }

  @test("Should move the last item to the front.", "move")
  lexical_list_move_last_to_front() {
    const sut = create(1, 2, 3);
    const item = assert_ok(sut.move(3, undefined, 1));
    assert.equal(item.previous, undefined);
    assert.equal(item.next, 1);
    assert_links(sut, [3, 1, 2]);
  }

  @test("Should move the first item to the end.", "move")
  lexical_list_move_first_to_end() {
    const sut = create(1, 2, 3);
    const item = assert_ok(sut.move(1, 3, undefined));
    assert.equal(item.previous, 3);
    assert.equal(item.next, undefined);
    assert_links(sut, [2, 3, 1]);
  }

  @test("Should move the first item between two others.", "move")
  lexical_list_move_first_to_middle() {
    const sut = create(1, 2, 3);
    assert_ok(sut.move(1, 2, 3));
    assert_links(sut, [2, 1, 3]);
  }

  @test("Should move the last item between two others.", "move")
  lexical_list_move_last_to_middle() {
    const sut = create(1, 2, 3);
    assert_ok(sut.move(3, 1, 2));
    assert_links(sut, [1, 3, 2]);
  }

  @test("Should move a middle item to both ends.", "move")
  lexical_list_move_middle_to_ends() {
    const sut = create(1, 2, 3, 4);
    assert_ok(sut.move(2, undefined, 1));
    assert_links(sut, [2, 1, 3, 4]);
    assert_ok(sut.move(3, 4, undefined));
    assert_links(sut, [2, 1, 4, 3]);
  }

  @test("Should swap two items in a list of two.", "move")
  lexical_list_move_swap_pair() {
    const sut = create(1, 2);
    assert_ok(sut.move(2, undefined, 1));
    assert_links(sut, [2, 1]);
    assert_ok(sut.move(2, 1, undefined));
    assert_links(sut, [1, 2]);
  }

  @test("Should keep the list consistent after many consecutive moves.", "move")
  lexical_list_move_many() {
    const sut = create(1, 2, 3, 4, 5);
    const expected = [1, 2, 3, 4, 5];
    const moves: [number, number | undefined, number | undefined][] = [
      [5, undefined, 1],
      [1, 4, undefined],
      [3, 5, 2],
      [2, undefined, 5],
      [4, 5, 3],
      [1, 2, 5],
    ];

    // Every move targets two adjacent items (or a single end of the list).
    for (const [id, previous, next] of moves) {
      assert_ok(sut.move(id, previous, next));
      expected.splice(expected.indexOf(id), 1);
      const index = previous === undefined ? 0 : expected.indexOf(previous) + 1;
      expected.splice(index, 0, id);
      assert_links(sut, expected);
    }
  }

  @test("Should insert repeatedly at the same gap without breaking the order.", "move")
  lexical_list_move_same_gap() {
    const ids = Array.from({ length: 12 }, (_, i) => i + 1);
    const sut = create(...ids);
    // Keeps moving the last item right after the first one, narrowing the gap each time.
    const expected = [...ids];
    for (let i = 0; i < 10; i++) {
      const last = sut.last()!.id;
      const second = expected[1]!;
      assert_ok(sut.move(last, expected[0], second));
      expected.splice(expected.indexOf(last), 1);
      expected.splice(1, 0, last);
      assert_links(sut, expected);
    }
  }

  @test("Should keep the selection pointing to the moved item.", "move")
  lexical_list_move_keeps_selection() {
    const sut = create(1, 2, 3);
    sut.select(1);
    assert_ok(sut.move(1, 3, undefined));
    assert.equal(sut.selected()?.id, 1);
    assert.equal(sut.selected(), sut.last());
  }
}
