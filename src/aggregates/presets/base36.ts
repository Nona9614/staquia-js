// Types
import type Staquia from "../../entities/staquia.js";
import type { IPresetOptions } from "../../interfaces/options.js";
// Aggregates
import { BASE36, presetLengths, presetOptions } from "./preset-options.js";

/**
 * Base 36: `0` as the zero, the digits `1`-`9` and the lowercase letters (base `36`). Safe with case insensitive
 * collations (the MySQL default) and where keys must be alphanumeric.
 *
 * @param options Changes the lengths, the threshold or the classes, see `IPresetOptions`.
 *
 * @example
 * import Staquia from "staquia";
 *
 * const start = Staquia.base36().start();
 * if (start.ok) console.log(start.value.toString()); // "iiiii" and a random character
 */
export default function base36(this: typeof Staquia, options?: IPresetOptions): Staquia {
  return this.fromCharacters(BASE36, ...presetLengths(options), presetOptions(options));
}
