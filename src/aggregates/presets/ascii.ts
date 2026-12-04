// Types
import type Staquia from "../../entities/staquia.js";
import type { IPresetOptions } from "../../interfaces/options.js";
import type { Result } from "../../result.js";
import type CreateError from "../../errors/create-error.js";
// Aggregates
import { ASCII, presetLengths, presetOptions, presetResult } from "./preset-options.js";

/**
 * Plain ASCII: `!` as the zero and every printable character from `#` to `~` except `'`, `\` and `` ` `` (base
 * `90`). The most compact choice per byte, and nothing to escape in JSON, SQL literals or logs.
 *
 * Without options the preset is always valid and returns the system; with options it returns a `Result`, a
 * `CreateError` when they are not valid.
 *
 * @example
 * import Staquia from "staquia";
 *
 * const start = Staquia.ascii().start();
 * if (start.ok) console.log(start.value.toString()); // "PPPPP" and a random character
 */
export default function ascii(this: typeof Staquia): Staquia;
/**
 * The preset with other lengths, threshold, noise or classes.
 *
 * @param options Changes the lengths, the threshold, the noise or the classes, see `IPresetOptions`.
 * @returns The system, or a `CreateError` when the options are not valid.
 */
export default function ascii(this: typeof Staquia, options: IPresetOptions): Result<Staquia, CreateError>;
export default function ascii(this: typeof Staquia, options?: IPresetOptions): Staquia | Result<Staquia, CreateError>;
export default function ascii(this: typeof Staquia, options?: IPresetOptions): Staquia | Result<Staquia, CreateError> {
  return presetResult(this.fromCharacters(ASCII, ...presetLengths(options), presetOptions(options)), options);
}
