// Types
import type Staquia from "../../entities/staquia.js";
import type { IPresetOptions } from "../../interfaces/options.js";
import type { Result } from "../../result.js";
import type CreateError from "../../errors/create-error.js";
// Aggregates
import { presetLengths, presetOptions, presetResult } from "./preset-options.js";

/**
 * The alphabet: `!` as the zero and the lowercase letters from `a` to `z` (base `27`). Readable positions, safe
 * in URLs, the system of every example of the documentation.
 *
 * Without options the preset is always valid and returns the system; with options it returns a `Result`, a
 * `CreateError` when they are not valid.
 *
 * @example
 * import Staquia from "staquia";
 *
 * const start = Staquia.alphabet().start();
 * if (start.ok) console.log(start.value.toString()); // "mmmmm" and a random letter, like "mmmmmq"
 */
export default function alphabet(this: typeof Staquia): Staquia;
/**
 * The preset with other lengths, threshold, noise or classes.
 *
 * @param options Changes the lengths, the threshold, the noise or the classes, see `IPresetOptions`.
 * @returns The system, or a `CreateError` when the options are not valid.
 */
export default function alphabet(this: typeof Staquia, options: IPresetOptions): Result<Staquia, CreateError>;
export default function alphabet(this: typeof Staquia, options?: IPresetOptions): Staquia | Result<Staquia, CreateError>;
export default function alphabet(this: typeof Staquia, options?: IPresetOptions): Staquia | Result<Staquia, CreateError> {
  return presetResult(this.create("!", "a", "z", ...presetLengths(options), presetOptions(options)), options);
}
