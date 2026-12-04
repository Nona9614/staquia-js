// Types
import type Staquia from "../../entities/staquia.js";
import type { IPresetOptions } from "../../interfaces/options.js";
import type { Result } from "../../result.js";
import type CreateError from "../../errors/create-error.js";
// Aggregates
import { URL_SAFE, presetLengths, presetOptions, presetResult } from "./preset-options.js";

/**
 * URL safe: the characters of URL safe base64 (`-`, `0`-`9`, `A`-`Z`, `_`, `a`-`z`) sorted by their code, `-` as
 * the zero (base `64`). Positions go in URLs, file names and HTML ids without any encoding.
 *
 * The characters are not in the base64 order: positions are sort keys, not encoded data, so they keep the order
 * a database compares them in.
 *
 * Without options the preset is always valid and returns the system; with options it returns a `Result`, a
 * `CreateError` when they are not valid.
 *
 * @example
 * import Staquia from "staquia";
 *
 * const start = Staquia.urlSafe().start();
 * if (start.ok) console.log(start.value.toString()); // "VVVVV" and a random character
 */
export default function urlSafe(this: typeof Staquia): Staquia;
/**
 * The preset with other lengths, threshold, noise or classes.
 *
 * @param options Changes the lengths, the threshold, the noise or the classes, see `IPresetOptions`.
 * @returns The system, or a `CreateError` when the options are not valid.
 */
export default function urlSafe(this: typeof Staquia, options: IPresetOptions): Result<Staquia, CreateError>;
export default function urlSafe(this: typeof Staquia, options?: IPresetOptions): Staquia | Result<Staquia, CreateError>;
export default function urlSafe(this: typeof Staquia, options?: IPresetOptions): Staquia | Result<Staquia, CreateError> {
  return presetResult(this.fromCharacters(URL_SAFE, ...presetLengths(options), presetOptions(options)), options);
}
