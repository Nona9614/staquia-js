/** The helpers shared by the algorithms specs. */
// Mocks
import AlphabeticalSystem from "../../../mocks/alphabetical-number-system.js";
import Position from "../../../../src/entities/position.js";
// Implementations
import AlphabeticalDigits from "../../../mocks/alphabetical-digits.js";
import ICrafter from "../../../../src/interfaces/crafter.js";

export const system = new AlphabeticalSystem();
export const crafter: ICrafter = {
  number: AlphabeticalDigits,
  position: Position,
};
