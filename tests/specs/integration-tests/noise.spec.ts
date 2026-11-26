// Node JS
import assert from "node:assert";
// Structures
import Staquia from "../../../src/entities/staquia.js";
import Noise from "../../../src/unions/noise.js";
import Spec from "../../structures/test-spec.js";
import LexicalList from "../../../src/lists/lexical-list.js";
// Errors
import CollisionRiskError from "../../../src/errors/collision-risk-error.js";
import OverflowError from "../../../src/errors/overflow-error.js";
import ThresholdReachedError from "../../../src/errors/threshold-reached-error.js";
// Types
import type IPosition from "../../../src/interfaces/position.js";
import type { Result } from "../../../src/result.js";
// Decorators
import setup from "../../decorators/setup.decorator.js";
import test from "../../decorators/test.decorator.js";

interface Item {
  id: number;
  position: string;
}

const assert_ok = <T>(result: Result<T, unknown>): T => {
  if (!result.ok) throw result.error instanceof Error ? result.error : Error(String(result.error));
  return result.value;
};

/** A seeded generator (mulberry32), the same one the Rust tests use. */
const seeded = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** The positions of a list are strictly increasing as plain strings, like a database with a binary collation. */
const assert_string_order = (list: LexicalList<number, Item>) => {
  const strings = assert_ok(list.toArray()).map((item) => item.position.toString());
  for (let i = 1; i < strings.length; i++) {
    assert.ok(strings[i - 1]! < strings[i]!, `"${strings[i - 1]}" must be less than "${strings[i]}" as strings.`);
  }
};

export default class NoiseTests extends Spec {
  constructor() {
    super("Noise", "Integration Test");
  }

  @setup
  init() {}

  @test("Should create the same positions as before without noise.", "noise")
  noise_off() {
    const system = Staquia.alphabet();
    assert.equal(system.noise, "off");
    const start = assert_ok(system.start());
    assert.equal(start.toString(), "mmmmm!");
    assert.equal(assert_ok(system.next(start)).toString(), "mmmmn!");
    assert.equal(assert_ok(system.core(start, system.next(start))).toString(), "mmmmmn");
  }

  @test("Should end the stacked positions with the random digits.", "noise")
  noise_stack() {
    const low = Staquia.alphabet({ noise: Noise.Low, random: () => 0.5 });
    assert.equal(low.noise, "low");
    const start = assert_ok(low.start());
    assert.equal(start.toString(), "mmmmmn");
    assert.equal(assert_ok(low.next(start)).toString(), "mmmmnn");
    assert.equal(assert_ok(low.previous(start)).toString(), "mmmmln");

    const high = Staquia.alphabet({ noise: "high", random: () => 0.5 });
    assert.equal(assert_ok(high.start()).toString(), "mmmmmmn"); // 13 ("m") of 27, then 1 + 13 ("n") of the 26 non zero digits
  }

  @test("Should never end a position with the zero.", "noise")
  noise_last_digit() {
    const zero = Staquia.alphabet({ noise: "high", random: () => 0 });
    assert.equal(assert_ok(zero.start()).toString(), "mmmmm!a");
    const one = Staquia.alphabet({ noise: "high", random: () => 0.9999999999999999 });
    assert.equal(assert_ok(one.start()).toString(), "mmmmmzz");
  }

  @test("Should create the cores strictly between both positions as strings.", "noise")
  noise_core_between() {
    const system = Staquia.alphabet({ noise: "high", random: seeded(7) });
    const pairs = [
      ["mmmmm", "mmmmn"],
      ["mmmmm", "mmmmmab"],
      ["mmmmmzz", "mmmmn"],
      ["a", "b"],
      ["mmmmmb", "mmmmmc"],
    ];
    for (const [a, b] of pairs) {
      const low = assert_ok(system.forge(a!));
      const high = assert_ok(system.forge(b!));
      for (let k = 0; k < 200; k++) {
        const core = assert_ok(system.core(low, high)).toString();
        assert.ok(low.toString() < core && core < high.toString(), `"${core}" must be between "${low}" and "${high}".`);
        assert.notEqual(core[core.length - 1], "!", `"${core}" must not end with the zero.`);
      }
    }
  }

  @test("Should give two clients moving into the same gap different positions.", "noise")
  noise_concurrent_moves() {
    const rows = () => [
      { id: 1, position: "mmmmm!" },
      { id: 2, position: "mmmmn!" },
      { id: 3, position: "mmmmo!" },
      { id: 4, position: "mmmmp!" },
    ];
    const clientA = new LexicalList<number, Item>(Staquia.alphabet({ noise: "high", random: seeded(1) }));
    const clientB = new LexicalList<number, Item>(Staquia.alphabet({ noise: "high", random: seeded(2) }));
    const a = rows();
    const b = rows();
    assert_ok(clientA.set(a));
    assert_ok(clientB.set(b));
    // Both move an item between 1 and 2 at the same time
    assert_ok(clientA.move(3, 1, 2));
    assert_ok(clientB.move(4, 1, 2));
    const third = a.find((row) => row.id === 3)!.position;
    const fourth = b.find((row) => row.id === 4)!.position;
    assert.notEqual(third, fourth);

    // The database merges both writes: the rows sorted as strings are a valid list
    const merged = [
      { id: 1, position: "mmmmm!" },
      { id: 2, position: "mmmmn!" },
      { id: 3, position: third },
      { id: 4, position: fourth },
    ].sort((x, y) => (x.position < y.position ? -1 : 1));
    const list = new LexicalList<number, Item>(Staquia.alphabet());
    assert_ok(list.set(merged));
    const order = assert_ok(list.toArray()).map((item) => item.id);
    assert.equal(order[0], 1);
    assert.equal(order[3], 2);
  }

  @test("Should keep the order of the strings after many noisy operations.", "noise")
  noise_list_order() {
    for (const system of [
      Staquia.alphabet({ noise: "low", random: seeded(3) }),
      Staquia.alphabet({ noise: "high", random: seeded(4) }),
      Staquia.default({ noise: "high", random: seeded(5) }),
      Staquia.base36({ noise: "high", random: seeded(6) }),
      Staquia.ascii({ noise: "high", random: seeded(8) }),
    ]) {
      const list = new LexicalList<number, Item>(system);
      const random = seeded(9);
      let counter = 1;
      for (let k = 0; k < 10; k++) assert_ok(list.push({ id: counter++, position: "" }));
      let anchor = 1;
      for (let step = 0; step < 600; step++) {
        const ids = assert_ok(list.toArray()).map((item) => item.id);
        if (random() < 0.1) {
          assert_ok(random() < 0.5 ? list.push({ id: counter++, position: "" }) : list.unshift({ id: counter++, position: "" }));
        } else {
          const id = ids[Math.floor(random() * ids.length)]!;
          if (id === anchor) continue;
          const rest = ids.filter((x) => x !== id);
          const next = rest[rest.indexOf(anchor) + 1];
          const moved = list.move(id, anchor, next);
          if (moved.ok) anchor = id;
          else assert_ok(list.repair(anchor));
        }
        assert_string_order(list);
      }
    }
  }

  @test("Should return a collision risk when the random digits don't fit whole.", "noise")
  noise_collision_risk() {
    const system = Staquia.create("!", "a", "z", 2, 4, 0, { noise: "high", random: seeded(11) });
    const low = assert_ok(system.start());
    let high: IPosition = assert_ok(system.next(low));
    const seen = new Set<number>();
    for (let k = 0; k < 40; k++) {
      const result = system.core(low, high);
      if (result.ok) {
        high = result.value;
        continue;
      }
      if (result.error instanceof OverflowError) break;
      let position: IPosition;
      if (result.error instanceof CollisionRiskError) {
        seen.add(result.error.random);
        assert.ok(result.error.random < 2);
        assert.ok(result.error.isCollisionRisk);
        position = result.error.position;
      } else if (result.error instanceof ThresholdReachedError) position = result.error.position;
      else throw result.error;
      assert.ok(low.toString() < position.toString() && position.toString() < high.toString());
      high = position;
    }
    assert.ok(seen.size > 0, "A collision risk was never returned.");
  }

  @test("Should space the positions again without noise.", "noise")
  noise_rebalance() {
    const list = new LexicalList<number, Item>(Staquia.alphabet({ noise: "high" }));
    for (let id = 1; id <= 3; id++) assert_ok(list.push({ id, position: "" }));
    assert.equal(assert_ok(list.toArray())[0]!.position.toString().length, 7);
    assert_ok(list.rebalance());
    assert.deepEqual(
      assert_ok(list.toArray()).map((item) => item.position.toString()),
      ["mmmmm!", "mmmmn!", "mmmmo!"],
    );
  }
}
