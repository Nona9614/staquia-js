// Types
import type Staquia from "../../entities/staquia.js";
import type { IPresetOptions } from "../../interfaces/options.js";
// Aggregates
import { ASCII, presetLengths, presetOptions } from "./preset-options.js";

/**
 * Plain ASCII: `!` as the zero and every printable character from `#` to `~` except `'`, `\` and `` ` `` (base
 * `90`). The most compact choice per byte, and nothing to escape in JSON, SQL literals or logs.
 *
 * @param options Changes the lengths, the threshold or the classes, see `IPresetOptions`.
 *
 * @example
 * import Staquia from "staquia";
 *
 * const start = Staquia.ascii().start();
 * if (start.ok) console.log(start.value.toString()); // "PPPPP" and a random character
 */
export default function ascii(this: typeof Staquia, options?: IPresetOptions): Staquia {
  return this.fromCharacters(ASCII, ...presetLengths(options), presetOptions(options));
}
