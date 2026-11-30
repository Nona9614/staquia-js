// Unions
import Noise, { NOISE_HIGH, NOISE_LOW, NOISE_OFF, type NoiseLevel } from "../../unions/noise.js";

/** The random digits of a noise level: `"off"` 0, `"low"` 1, `"high"` 2 (`lr` of the number system). */
export function noiseDigits(level: NoiseLevel | undefined): Noise {
  switch (level) {
    case "high":
      return NOISE_HIGH;
    case "low":
      return NOISE_LOW;
    default:
      return NOISE_OFF;
  }
}

/** The noise level of a number of random digits, the opposite of `noiseDigits`. */
export function noiseLevel(digits: Noise): NoiseLevel {
  switch (digits) {
    case NOISE_HIGH:
      return "high";
    case NOISE_LOW:
      return "low";
    default:
      return "off";
  }
}
