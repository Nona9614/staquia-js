// Interfaces
import ISpacer from "../../interfaces/spacer.js";
// Aggregates
import spread from "./spread.js";
import stackRoom from "./stack-room.js";

export { spread, stackRoom };

const spacer = { spread, stackRoom } as ISpacer;
export default spacer;
