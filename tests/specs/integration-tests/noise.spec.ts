// Node JS
import assert from "node:assert";
// Structures
import Staquia from "../../../src/entities/staquia.js";
import { noiseSeed } from "../../../src/aggregates/noise/random.js";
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

/** A seeded generator for the operations of a test (mulberry32), not for the noise. */
const operations = (seed: number) => () => {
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
    const system = Staquia.alphabet({ noise: "off" }).unwrap();
    assert.equal(system.noise, "off");
    const start = assert_ok(system.start());
    assert.equal(start.toString(), "mmmmm!");
    assert.equal(assert_ok(system.next(start)).toString(), "mmmmn!");
    assert.equal(assert_ok(system.core(start, system.next(start))).toString(), "mmmmmn");
  }

  @test("Should end the stacked positions with the random digits.", "noise")
  noise_stack() {
    // SplitMix64 from the seed 0 draws 0.8833…, 0.4315… and 0.0264…: the last random digit is 1 + floor(x × 26)
    noiseSeed(0);
    const low = Staquia.alphabet({ noise: "low" }).unwrap();
    assert.equal(low.noise, "low");
    const start = assert_ok(low.start());
    assert.equal(start.toString(), "mmmmmw");
    assert.equal(assert_ok(low.next(start)).toString(), "mmmmnl");
    assert.equal(assert_ok(low.previous(start)).toString(), "mmmmla");

    // The first random digit is floor(x × 27) and can be the zero, only the last one can't
    noiseSeed(0);
    assert.equal(assert_ok(Staquia.alphabet({ noise: "high" }).unwrap().start()).toString(), "mmmmmwl");
  }

  @test("Should repeat the same positions with the same seed.", "noise")
  noise_seed_repeats() {
    const positions = () => {
      const system = Staquia.alphabet({ noise: "high" }).unwrap();
      const start = assert_ok(system.start());
      return [start, assert_ok(system.next(start)), assert_ok(system.core(start, system.next(start)))].map((p) => p.toString());
    };
    noiseSeed(42);
    const first = positions();
    noiseSeed(42n);
    assert.deepEqual(positions(), first);
    // A new seed from the platform
    noiseSeed();
    assert.notDeepEqual(positions(), first);
  }

  @test("Should only add the random digits to Z: N is the exact one.", "noise")
  noise_keeps_n() {
    const exact = Staquia.alphabet({ noise: "off" }).unwrap();
    noiseSeed(12);
    const noisy = Staquia.alphabet({ noise: "high" }).unwrap();
    let reference = assert_ok(exact.start());
    for (let k = 0; k < 20; k++) {
      const position = assert_ok(noisy.next(reference));
      const expected = assert_ok(exact.next(reference));
      assert.equal(position.toString().slice(0, 5), expected.toString().slice(0, 5));
      assert.equal(position.toString().length, 7);
      reference = expected;
    }
  }

  @test("Should switch the noise off and on again.", "noise")
  noise_switch() {
    noiseSeed(0);
    const system = Staquia.alphabet({ noise: "high" }).unwrap();
    system.deterministic();
    assert.equal(assert_ok(system.start()).toString(), "mmmmm!");
    system.noisy();
    assert.equal(assert_ok(system.start()).toString(), "mmmmmwl");

    // Without noise, `noisy` changes nothing
    const exact = Staquia.alphabet({ noise: "off" }).unwrap();
    exact.noisy();
    assert.equal(assert_ok(exact.start()).toString(), "mmmmm!");
  }

  @test("Should keep the noise on after spacing the positions again.", "noise")
  noise_after_rebalance() {
    const list = new LexicalList<number, Item>(Staquia.alphabet({ noise: "high" }).unwrap());
    for (let id = 1; id <= 3; id++) assert_ok(list.push({ id, position: "" }));
    assert_ok(list.rebalance());
    // N after "mmmmo!" and two random digits
    const pushed = assert_ok(list.push({ id: 4, position: "" })).position.toString();
    assert.equal(pushed.slice(0, 5), "mmmmp");
    assert.equal(pushed.length, 7);
  }

  @test("Should never end a position with the zero.", "noise")
  noise_last_digit() {
    noiseSeed(5);
    const system = Staquia.alphabet({ noise: "high" }).unwrap();
    let zeroFirst = 0;
    for (let k = 0; k < 3000; k++) {
      const start = assert_ok(system.start()).toString();
      assert.notEqual(start[6], "!", `"${start}" must not end with the zero.`);
      if (start[5] === "!") zeroFirst++;
    }
    // The first random digit can be the zero (about 1 in 27)
    assert.ok(zeroFirst > 0, "The first random digit was never the zero.");
  }

  @test("Should create the cores strictly between both positions as strings.", "noise")
  noise_core_between() {
    noiseSeed(7);
    const system = Staquia.alphabet({ noise: "high" }).unwrap();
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
    noiseSeed(1);
    const clientA = new LexicalList<number, Item>(Staquia.alphabet({ noise: "high" }).unwrap());
    const clientB = new LexicalList<number, Item>(Staquia.alphabet({ noise: "high" }).unwrap());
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
    noiseSeed(3);
    for (const system of [
      Staquia.alphabet({ noise: "low" }).unwrap(),
      Staquia.alphabet({ noise: "high" }).unwrap(),
      Staquia.default({ noise: "high" }).unwrap(),
      Staquia.base36({ noise: "high" }).unwrap(),
      Staquia.ascii({ noise: "high" }).unwrap(),
    ]) {
      const list = new LexicalList<number, Item>(system);
      const random = operations(9);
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
    noiseSeed(11);
    const system = Staquia.create("!", "a", "z", 2, 4, 0, { noise: "high" }).unwrap();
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
    const list = new LexicalList<number, Item>(Staquia.alphabet({ noise: "high" }).unwrap());
    for (let id = 1; id <= 3; id++) assert_ok(list.push({ id, position: "" }));
    assert.equal(assert_ok(list.toArray())[0]!.position.toString().length, 7);
    assert_ok(list.rebalance());
    assert.deepEqual(
      assert_ok(list.toArray()).map((item) => item.position.toString()),
      ["mmmmm!", "mmmmn!", "mmmmo!"],
    );
  }
}
