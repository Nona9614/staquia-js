// Types
import type Staquia from "../../entities/staquia.js";
import type { IPresetOptions } from "../../interfaces/options.js";
import type { Result } from "../../result.js";
import type CreateError from "../../errors/create-error.js";
// Aggregates
import { presetLengths, presetOptions, presetResult } from "./preset-options.js";

/**
 * Creates the default number system, ready for production: the zero `!`, the digits from
 * `\u00B0` (°) to `\u04B1` (ұ), a base `1027` system, with `ln = 5`, `lz = 20`, `fϰ = 0.15` and low noise.
 *
 * Every preset has low noise by default (one random digit at the end of every new position, see `NoiseLevel`), so
 * two clients moving into the same gap at the same time rarely get the same position. Pass `{ noise: "off" }` for
 * the same positions every time, or `{ noise: "high" }`.
 *
 * @example
 * import Staquia from "staquia";
 *
 * const system = Staquia.default();
 * // The same as
 * const same = Staquia.create("!", "\u00B0", "\u04B1", 5, 20, 0.15, { noise: "low" }).expect("a valid system");
 *
 * const start = system.start();
 * if (start.ok) console.log(start.value.toString()); // "ʰʰʰʰʰ" and a random digit
 *
 * // Without noise
 * const exact = Staquia.default({ noise: "off" }).expect("a valid system").start();
 * if (exact.ok) console.log(exact.value.toString()); // "ʰʰʰʰʰ!"
 *
 * @returns The default `Staquia` system.
 *
 * @remarks
 * Try other settings for your project in the Setup App of the
 * [documentation](https://nona9614.github.io/staquia/#view=setup&lang=javascript).
 */
export default function defaultSystem(this: typeof Staquia): Staquia;
/**
 * The preset with other lengths, threshold, noise or classes.
 *
 * @param options Changes the lengths, the threshold, the noise or the classes, see `IPresetOptions`.
 * @returns The system, or a `CreateError` when the options are not valid.
 */
export default function defaultSystem(this: typeof Staquia, options: IPresetOptions): Result<Staquia, CreateError>;
export default function defaultSystem(this: typeof Staquia, options?: IPresetOptions): Staquia | Result<Staquia, CreateError>;
export default function defaultSystem(this: typeof Staquia, options?: IPresetOptions): Staquia | Result<Staquia, CreateError> {
  return presetResult(this.create("!", "\u00B0", "\u04B1", ...presetLengths(options), presetOptions(options)), options);
}
