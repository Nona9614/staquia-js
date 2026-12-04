// Intefaces
import ICrafter from "./crafter.js";
// Unions
import { NoiseLevel } from "../unions/noise.js";

/**
 * The options of `Staquia.create`: the noise (`noise`), and the classes used to create the positions
 * (`position`) and their numbers (`number`). Every one is optional: no noise, and `Position` and `Digits`.
 *
 * The class passed is never modified: each system creates its own subclass of it, so the same class
 * can be passed to many systems and `instanceof` works as usual.
 *
 * There are no handlers for the overflow or the threshold: every function that may fail returns a
 * `Result` that is checked synchronously instead.
 *
 * @example
 * import Staquia, { Position } from "staquia";
 *
 * class JsonPosition extends Position {
 *   // Serializes the position as its string instead of its internal digits
 *   toJSON() {
 *     return this.toString();
 *   }
 * }
 *
 * const system = Staquia.create("!", "a", "z", 5, 15, 0.15, { position: JsonPosition }).expect("a valid system");
 *
 * const start = system.start();
 * if (start.ok) {
 *   console.log(start.value instanceof JsonPosition); // true
 *   console.log(JSON.stringify({ id: 1, position: start.value })); // '{"id":1,"position":"mmmmm!"}'
 * }
 */
export default interface IStaquiaOptions extends Partial<ICrafter> {
  /** How many random digits end every new position, see `NoiseLevel`. `"off"` by default. */
  noise?: NoiseLevel;
}

/**
 * The options of a preset (`Staquia.alphabet()`, `Staquia.urlSafe()`...): the preset sets the characters, these
 * change the lengths, the threshold, the noise (`"low"` by default) and the classes of `IStaquiaOptions`.
 *
 * @example
 * import Staquia from "staquia";
 *
 * // The URL safe characters with a longer `N` section
 * const system = Staquia.urlSafe({ ln: 6 }).expect("a valid system");
 */
export interface IPresetOptions extends IStaquiaOptions {
  /** How many random digits end every new position, see `NoiseLevel`. `"low"` by default in the presets. */
  noise?: NoiseLevel;
  /** The fixed length of the `N` section (`5` by default). */
  ln?: number;
  /** The max length of the `Z` section (`15` by default). */
  lz?: number;
  /** The threshold factor from `0` to `1` (`0.15` by default). */
  fϰ?: number;
}
