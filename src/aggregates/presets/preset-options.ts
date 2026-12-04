// Types
import type Staquia from "../../entities/staquia.js";
import type CreateError from "../../errors/create-error.js";
import type { Result } from "../../result.js";
import type { IPresetOptions } from "../../interfaces/options.js";

/** The characters of `Staquia.ascii()`: `!` as the zero and printable ASCII from `#` to `~` without `'`, `\` and `` ` ``. */
export const ASCII = "!#$%&()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqrstuvwxyz{|}~";
/** The characters of `Staquia.urlSafe()`: the URL safe base64 characters sorted by their code, `-` as the zero. */
export const URL_SAFE = "-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz";
/** The characters of `Staquia.base36()`: `0` as the zero, the digits and the lowercase letters. */
export const BASE36 = "0123456789abcdefghijklmnopqrstuvwxyz";

/** The lengths of a preset: `ln = 5`, `lz = 20` and `fϰ = 0.15` unless the options change them. */
export function presetLengths(options?: IPresetOptions): [ln: number, lz: number, fϰ: number] {
  return [options?.ln ?? 5, options?.lz ?? 20, options?.fϰ ?? 0.15];
}

/** The options of a preset: low noise unless they say otherwise. */
export function presetOptions(options?: IPresetOptions): IPresetOptions {
  return { ...options, noise: options?.noise ?? "low" };
}

/**
 * Without options a preset is always valid, so it returns the system itself; with options, the `Result` of
 * creating it, a `CreateError` when they are not valid.
 */
export function presetResult(result: Result<Staquia, CreateError>, options?: IPresetOptions): Staquia | Result<Staquia, CreateError> {
  return options === undefined ? result.expect("The presets are valid without options") : result;
}
