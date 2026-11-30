// Types
import type Staquia from "../../entities/staquia.js";
import type { IPresetOptions } from "../../interfaces/options.js";
// Aggregates
import { presetLengths, presetOptions } from "./preset-options.js";

/**
 * The alphabet: `!` as the zero and the lowercase letters from `a` to `z` (base `27`). Readable positions, safe
 * in URLs, the system of every example of the documentation.
 *
 * @param options Changes the lengths, the threshold or the classes, see `IPresetOptions`.
 *
 * @example
 * import Staquia from "staquia";
 *
 * const start = Staquia.alphabet().start();
 * if (start.ok) console.log(start.value.toString()); // "mmmmm" and a random letter, like "mmmmmq"
 */
export default function alphabet(this: typeof Staquia, options?: IPresetOptions): Staquia {
  return this.create("!", "a", "z", ...presetLengths(options), presetOptions(options));
}
