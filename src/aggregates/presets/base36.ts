// Types
import type Staquia from "../../entities/staquia.js";
import type { IPresetOptions } from "../../interfaces/options.js";
import type { Result } from "../../result.js";
import type CreateError from "../../errors/create-error.js";
// Aggregates
import { BASE36, presetLengths, presetOptions, presetResult } from "./preset-options.js";

/**
 * Base 36: `0` as the zero, the digits `1`-`9` and the lowercase letters (base `36`). Safe with case insensitive
 * collations (the MySQL default) and where keys must be alphanumeric.
 *
 * Without options the preset is always valid and returns the system; with options it returns a `Result`, a
 * `CreateError` when they are not valid.
 *
 * @example
 * import Staquia from "staquia";
 *
 * const start = Staquia.base36().start();
 * if (start.ok) console.log(start.value.toString()); // "iiiii" and a random character
 */
export default function base36(this: typeof Staquia): Staquia;
/**
 * The preset with other lengths, threshold, noise or classes.
 *
 * @param options Changes the lengths, the threshold, the noise or the classes, see `IPresetOptions`.
 * @returns The system, or a `CreateError` when the options are not valid.
 */
export default function base36(this: typeof Staquia, options: IPresetOptions): Result<Staquia, CreateError>;
export default function base36(this: typeof Staquia, options?: IPresetOptions): Staquia | Result<Staquia, CreateError>;
export default function base36(this: typeof Staquia, options?: IPresetOptions): Staquia | Result<Staquia, CreateError> {
  return presetResult(this.fromCharacters(BASE36, ...presetLengths(options), presetOptions(options)), options);
}
