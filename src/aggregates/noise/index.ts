// Interfaces
import INoiser from "../../interfaces/noiser.js";
// Aggregates
import pollute from "./pollute.js";
import jitter from "./jitter.js";
import jitterBetween from "./jitter-between.js";
import isCollisionRisk from "./is-collision-risk.js";

export { pollute, jitter, jitterBetween, isCollisionRisk };
export { noiseDigits, noiseLevel } from "./levels.js";
export { noiseSeed, random } from "./random.js";

const noiser = { pollute, jitter, jitterBetween, isCollisionRisk } as INoiser;
export default noiser;
