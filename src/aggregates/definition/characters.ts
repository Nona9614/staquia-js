// Errors
import CreateError from "../../errors/create-error.js";

// The characters must be up to U+FFFF and never the surrogates, so every language compares them in the same order
const BMP_END = 0xffff;
const SURROGATE_START = 0xd800;
const SURROGATE_END = 0xdfff;

const isSurrogate = (point: number) => point >= SURROGATE_START && point <= SURROGATE_END;

/** A character of a system: one code point up to `U+FFFF` that is not a surrogate. */
function verifyCharacter(character: string): CreateError | undefined {
  const point = character.codePointAt(0)!;
  if (point > BMP_END || isSurrogate(point)) return CreateError.character(character);
  return undefined;
}

/** The `zero`, `first` and `last` of a range: single characters with `zero < first <= last`. */
export function verifyRange(zero: unknown, first: unknown, last: unknown): CreateError | undefined {
  for (const value of [zero, first, last]) {
    if (typeof value !== "string" || [...value].length !== 1) return CreateError.notACharacter(value);
  }
  const [z, f, l] = [zero, first, last] as [string, string, string];
  for (const character of [z, f, l]) {
    const error = verifyCharacter(character);
    if (error) return error;
  }
  const [zp, fp, lp] = [z.codePointAt(0)!, f.codePointAt(0)!, l.codePointAt(0)!];
  if (!(zp < fp && fp <= lp)) return CreateError.order(z, f, l);
  // Surrogates are not characters, they can't be digits
  if (fp <= SURROGATE_END && lp >= SURROGATE_START) return CreateError.character(l);
  return undefined;
}

/** A character set: the zero followed by every digit, sorted by their code without repeating any. */
export function verifySet(set: unknown): CreateError | undefined {
  const characters = typeof set === "string" ? [...set] : [];
  if (characters.length < 2) return CreateError.fewCharacters(characters.length);
  for (let index = 1; index < characters.length; index++) {
    if (characters[index]!.codePointAt(0)! <= characters[index - 1]!.codePointAt(0)!) return CreateError.unsorted(index);
  }
  for (const character of characters) {
    const error = verifyCharacter(character);
    if (error) return error;
  }
  return undefined;
}
