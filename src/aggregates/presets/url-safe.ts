// Types
import type Staquia from "../../entities/staquia.js";
import type { IPresetOptions } from "../../interfaces/options.js";
// Aggregates
import { URL_SAFE, presetLengths, presetOptions } from "./preset-options.js";

/**
 * URL safe: the characters of URL safe base64 (`-`, `0`-`9`, `A`-`Z`, `_`, `a`-`z`) sorted by their code, `-` as
 * the zero (base `64`). Positions go in URLs, file names and HTML ids without any encoding.
 *
 * The characters are not in the base64 order: positions are sort keys, not encoded data, so they keep the order
 * a database compares them in.
 *
 * @param options Changes the lengths, the threshold or the classes, see `IPresetOptions`.
 *
 * @example
 * import Staquia from "staquia";
 *
 * const start = Staquia.urlSafe().start();
 * if (start.ok) console.log(start.value.toString()); // "VVVVV" and a random character
 */
export default function urlSafe(this: typeof Staquia, options?: IPresetOptions): Staquia {
  return this.fromCharacters(URL_SAFE, ...presetLengths(options), presetOptions(options));
}
