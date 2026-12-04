// Constants
import { MAX_LENGTH } from "../../constants.js";
// Errors
import CreateError from "../../errors/create-error.js";
// Aggregates
import { noiseDigits } from "../noise/levels.js";

const NOISE_LEVELS: readonly unknown[] = ["off", "low", "high"];

/** `ln` and `lz`: whole numbers of at least `1`, with `ln + lz` at most `MAX_LENGTH`; the factor from `0` to `1`. */
export function verifyLengths(ln: number, lz: number, fϰ: number): CreateError | undefined {
  if (!Number.isInteger(ln) || !Number.isInteger(lz) || ln < 1 || lz < 1 || ln + lz > MAX_LENGTH) return CreateError.length(ln, lz);
  if (!(fϰ >= 0 && fϰ <= 1)) return CreateError.threshold(fϰ);
  return undefined;
}

/** The noise (after the lengths): a known level whose digits, taken from `lz`, leave 2 for the order. */
export function verifyNoise(lz: number, noise: unknown): CreateError | undefined {
  if (noise === undefined) return undefined;
  if (!NOISE_LEVELS.includes(noise)) return CreateError.unknownNoise(noise);
  const level = noise as "off" | "low" | "high";
  const digits = noiseDigits(level);
  if (digits > 0 && lz < digits + 2) return CreateError.noise(lz, level, digits);
  return undefined;
}
