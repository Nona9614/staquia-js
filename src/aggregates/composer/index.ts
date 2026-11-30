// Interfaces
import IComposer from "../../interfaces/composer.js";
// Aggregates
import compose from "./compose.js";
import raw from "./raw.js";
import reduce from "./reduce.js";
import floor from "./floor.js";
import ceil from "./ceil.js";
import toString from "./get-string-builder.js";

const crafter = {
  reduce,
  raw,
  compose,
  floor,
  ceil,
} as IComposer;

export { reduce, raw, compose, floor, ceil, toString };
export default crafter;
